import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { Router, Request, Response, RequestHandler, NextFunction } from "express";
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
  proposalSchema,
  proposalTranslationSchema,
  proposalRevisionSchema,
  proposalStatusSchema,
  projectDocumentSchema,
  projectDeliverableSchema,
  deliverableApprovalSchema,
  projectChangeRequestSchema,
  projectMeetingSchema,
  projectCommunicationSchema,
  projectDecisionSchema,
  projectDelaySchema,
  projectPaymentMilestoneSchema,
  projectPaymentTransactionSchema,
  projectCloseoutSchema,
  projectSupportSchema,
  projectDepositSchema,
  projectPhaseSchema,
  projectTaskSchema,
  transactionSchema,
} from "../validators/schemas.js";

const admin = Router();
const ingest = Router();
const PROJECT_DOCUMENTS_BUCKET = "project-documents";

// Express 4 does not forward rejected async handlers. Wrap every operations
// route once so audit failures and other unexpected errors become responses
// instead of unhandled promises.
const adminRouter = admin as unknown as Record<string, (...args: unknown[]) => unknown>;
for (const method of ["get", "post", "put", "patch", "delete"] as const) {
  const original = adminRouter[method].bind(admin);
  adminRouter[method] = ((path: unknown, ...handlers: unknown[]) => original(path, ...handlers.map((handler) => {
    if (typeof handler !== "function") return handler;
    const asyncHandler: RequestHandler = (req, res, next) => { void Promise.resolve((handler as RequestHandler)(req, res, next)).catch(next); };
    return asyncHandler;
  })));
}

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
  const { error } = await supabase.from("audit_logs").insert({
    actor_id: actorId(req),
    entity_type: entityType,
    entity_id: entityId,
    action,
    after_data: afterData || null,
  });
  if (error) throw new Error(`Audit log write failed: ${error.message}`);
}

const phaseTransitions: Record<string, string[]> = {
  NOT_STARTED: ["NOT_STARTED", "IN_PROGRESS", "ON_HOLD", "CANCELLED"],
  IN_PROGRESS: ["IN_PROGRESS", "INTERNAL_REVIEW", "BLOCKED", "ON_HOLD", "CANCELLED"],
  INTERNAL_REVIEW: ["INTERNAL_REVIEW", "CLIENT_REVIEW", "REVISION_REQUESTED", "IN_PROGRESS", "BLOCKED", "ON_HOLD"],
  CLIENT_REVIEW: ["CLIENT_REVIEW", "REVISION_REQUESTED", "APPROVED", "IN_PROGRESS", "ON_HOLD"],
  REVISION_REQUESTED: ["REVISION_REQUESTED", "IN_PROGRESS", "INTERNAL_REVIEW", "ON_HOLD"],
  APPROVED: ["APPROVED", "COMPLETED"], COMPLETED: ["COMPLETED"], BLOCKED: ["BLOCKED", "IN_PROGRESS", "ON_HOLD"], ON_HOLD: ["ON_HOLD", "IN_PROGRESS", "CANCELLED"], CANCELLED: ["CANCELLED"],
};
const taskTransitions: Record<string, string[]> = {
  BACKLOG: ["BACKLOG", "AVAILABLE", "ASSIGNED", "CANCELLED"], AVAILABLE: ["AVAILABLE", "ASSIGNED", "IN_PROGRESS", "CANCELLED"], ASSIGNED: ["ASSIGNED", "IN_PROGRESS", "ON_HOLD", "CANCELLED"], IN_PROGRESS: ["IN_PROGRESS", "INTERNAL_REVIEW", "BLOCKED", "ON_HOLD", "CANCELLED"], INTERNAL_REVIEW: ["INTERNAL_REVIEW", "CHANGES_REQUESTED", "DONE", "IN_PROGRESS"], CHANGES_REQUESTED: ["CHANGES_REQUESTED", "IN_PROGRESS", "INTERNAL_REVIEW"], DONE: ["DONE"], BLOCKED: ["BLOCKED", "IN_PROGRESS", "ON_HOLD"], ON_HOLD: ["ON_HOLD", "IN_PROGRESS", "CANCELLED"], CANCELLED: ["CANCELLED"],
};
function transitionAllowed(map: Record<string, string[]>, current: string, next: string) { return Boolean(map[current]?.includes(next)); }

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

admin.get("/campaign-content", async (_req: Request, res: Response) => {
  const pageSize = 500;
  const rows: unknown[] = [];
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase.from("campaign_content")
      .select("*, owner:admin_users(id,name,email)")
      .order("planned_at", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false })
      .order("id", { ascending: true })
      .range(offset, offset + pageSize - 1);
    if (error) return res.status(500).json({ error: error.message });
    rows.push(...(data || []));
    if (!data || data.length < pageSize) break;
  }
  res.json({ data: rows });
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
  const { data, error } = await supabase.from("client_projects").select("id,name,description,status,progress_percent,agreed_price,currency,starts_at,due_at,portfolio_project_id,client:clients(id,name,company),lead:contact_requests(id,name,email,company,lead_stage),documents:project_documents(id)").order("updated_at", { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data: data || [] });
});

// Lightweight first paint for the project page. Heavy payout joins and
// signed storage URLs stay out of this request and are fetched only when the
// user opens a section or previews a document.
admin.get("/client-projects/:id/shell", async (req: Request, res: Response) => {
  const { data, error } = await supabase
    .from("client_projects")
    .select("id,name,description,status,progress_percent,agreed_price,currency,notes,starts_at,due_at,portfolio_project_id,client:clients(id,name,company,email,phone,country,notes),lead:contact_requests(id,name,email,company,lead_stage),documents:project_documents(id,name,document_type,url,storage_path,mime_type,notes,created_at),assignments:project_freelancers(id,pool_share_percent,freelancer:freelancers(id,name,email,phone,country,skills,status,notes,messaging_url))")
    .eq("id", req.params.id)
    .maybeSingle();
  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: "Client project not found" });
  res.json({ data });
});

admin.get("/client-projects/:id/documents/:documentId/url", async (req: Request, res: Response) => {
  const { data: document, error } = await supabase
    .from("project_documents")
    .select("id,url,storage_path")
    .eq("id", req.params.documentId)
    .eq("project_id", req.params.id)
    .maybeSingle();
  if (error) return res.status(500).json({ error: error.message });
  if (!document) return res.status(404).json({ error: "Project document not found" });
  if (!document.storage_path) return res.json({ data: { url: document.url } });
  const { data: signed, error: signedError } = await supabase.storage.from(PROJECT_DOCUMENTS_BUCKET).createSignedUrl(String(document.storage_path), 3600);
  if (signedError || !signed?.signedUrl) return res.status(500).json({ error: signedError?.message || "Unable to create document URL" });
  res.json({ data: { url: signed.signedUrl } });
});

admin.get("/client-projects/:id", async (req: Request, res: Response) => {
  const { data, error } = await supabase.from("client_projects").select("*, client:clients(*), lead:contact_requests(id, name, email, company, lead_stage), documents:project_documents(*), assignments:project_freelancers(*, freelancer:freelancers(*), payouts:payout_schedules(*))").eq("id", req.params.id).maybeSingle();
  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: "Client project not found" });
  res.json({ data: (await addSignedDocumentUrls([data]))[0] });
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
  if (p.status === "CANCELLED") {
    const { data, error } = await supabase.rpc("cancel_client_project", {
      p_project_id: req.params.id,
      p_actor_id: actorId(req),
    });
    if (error) return res.status(error.message.includes("not found") ? 404 : 500).json({ error: error.message });
    if (!data) return res.status(404).json({ error: "Client project not found" });
    return res.json({ data });
  }
  if (p.status === "ACTIVE") {
    const { data: current } = await supabase.from("client_projects").select("deposit_status").eq("id", req.params.id).maybeSingle();
    if (!current || !["VERIFIED", "PAID", "SETTLED"].includes(String(current.deposit_status).toUpperCase())) return res.status(409).json({ error: "Verify the project deposit before activating the project" });
  }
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
  const { data: project, error: projectError } = await supabase.from("client_projects").select("id,status").eq("id", req.params.id).maybeSingle();
  if (projectError) return res.status(500).json({ error: projectError.message });
  if (!project) return res.status(404).json({ error: "Client project not found" });
  if (project.status !== "CANCELLED") return res.status(409).json({ error: "Cancel the project before deleting it. Cancellation also unlinks freelancers and cancels assigned tasks." });
  const { count: assignmentCount, error: assignmentError } = await supabase.from("project_freelancers").select("id", { count: "exact", head: true }).eq("project_id", req.params.id);
  if (assignmentError) return res.status(500).json({ error: assignmentError.message });
  if ((assignmentCount || 0) > 0) return res.status(409).json({ error: "Project still has freelancer assignments. Refresh after cancellation before deleting." });
  const { error } = await supabase.from("client_projects").delete().eq("id", req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  await audit(req, "client_project", String(req.params.id), "deleted", { status: "CANCELLED" });
  res.json({ message: "Client project deleted" });
});

admin.get("/proposals", async (req: Request, res: Response) => {
  const status = typeof req.query.status === "string" ? req.query.status : null;
  let query = supabase
    .from("proposals")
    .select("*, client:clients(*), lead:contact_requests(id,name,email,company,lead_stage), versions:proposal_versions!proposal_versions_proposal_id_fkey(id,version_number,status,total_amount,warranty_days,accepted_at,created_at)")
    .order("updated_at", { ascending: false });
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data: data || [] });
});

admin.get("/proposals/:id", async (req: Request, res: Response) => {
  const { data, error } = await supabase
    .from("proposals")
    .select("*, client:clients(*), lead:contact_requests(id,name,email,company,lead_stage), versions:proposal_versions!proposal_versions_proposal_id_fkey(*, translations:proposal_translations(*), phases:proposal_phases(*), milestones:proposal_payment_milestones(*))")
    .eq("id", req.params.id)
    .maybeSingle();
  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: "Proposal not found" });
  res.json({ data });
});

admin.post("/proposals", async (req: Request, res: Response) => {
  const parsed = proposalSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid proposal", details: parsed.error.flatten() });
  const p = parsed.data;
  if (!p.clientId && !p.leadId) return res.status(400).json({ error: "Link the proposal to a client or lead before saving" });

  const { data: proposal, error: proposalError } = await supabase.from("proposals").insert({
    title: p.title,
    project_name: p.projectName,
    client_id: p.clientId || null,
    lead_id: p.leadId || null,
    prepared_by: actorId(req),
    primary_language: p.primaryLanguage,
    valid_until: p.validUntil || null,
  }).select("*").single();
  if (proposalError || !proposal) return res.status(500).json({ error: proposalError?.message || "Failed to create proposal" });

  const { data: version, error: versionError } = await supabase.from("proposal_versions").insert({
    proposal_id: proposal.id,
    version_number: 1,
    status: "DRAFT",
    total_amount: p.totalAmount,
    discount_type: p.discountType || null,
    discount_value: p.discountValue ?? null,
    warranty_days: p.warrantyDays,
    created_by: actorId(req),
  }).select("*").single();
  if (versionError || !version) {
    await supabase.from("proposals").delete().eq("id", proposal.id);
    return res.status(500).json({ error: versionError?.message || "Failed to create proposal version" });
  }

  const translations = Object.entries(p.translations || {});
  if (!translations.length && p.summary) translations.push([p.primaryLanguage, {
    coverTitle: p.title,
    executiveSummary: p.summary,
    aboutQodily: "",
    projectVision: "",
    objectives: [],
    scope: {},
    functionalRequirements: [],
    nonFunctionalRequirements: [],
    technologyArchitecture: {},
    clientResponsibilities: [],
    assumptions: [],
    supportTerms: "",
    closingTerms: "",
  }]);
  if (translations.length) {
    const rows = translations.map(([locale, value]) => ({
      version_id: version.id,
      locale,
      cover_title: value.coverTitle || p.title,
      executive_summary: value.executiveSummary || (locale === p.primaryLanguage ? p.summary : ""),
      about_qodily: value.aboutQodily || "",
      project_vision: value.projectVision || "",
      objectives: value.objectives || [],
      scope: value.scope || {},
      functional_requirements: value.functionalRequirements || [],
      non_functional_requirements: value.nonFunctionalRequirements || [],
      technology_architecture: value.technologyArchitecture || {},
      client_responsibilities: value.clientResponsibilities || [],
      assumptions: value.assumptions || [],
      support_terms: value.supportTerms || "",
      closing_terms: value.closingTerms || "",
    }));
    const { error: translationError } = await supabase.from("proposal_translations").insert(rows);
    if (translationError) return res.status(500).json({ error: translationError.message });
  }
  if (p.phases.length) {
    const { data: phases, error: phaseError } = await supabase.from("proposal_phases").insert(p.phases.map((phase) => ({ version_id: version.id, phase_number: phase.phaseNumber, name: phase.name, objective: phase.objective, description: phase.description, deliverables: phase.deliverables, acceptance_criteria: phase.acceptanceCriteria, client_inputs: phase.clientInputs, dependencies: phase.dependencies, price_dzd: phase.priceDzd, starts_on: phase.startsOn || null, due_on: phase.dueOn || null }))).select("*");
    if (phaseError) return res.status(500).json({ error: phaseError.message });
    if (p.milestones.length) {
      const phaseByNumber = new Map((phases || []).map((phase) => [phase.phase_number, phase.id]));
      const { error: milestoneError } = await supabase.from("proposal_payment_milestones").insert(p.milestones.map((milestone) => ({ version_id: version.id, phase_id: milestone.phaseNumber ? phaseByNumber.get(milestone.phaseNumber) || null : null, name: milestone.name, amount_dzd: milestone.amountDzd, percent: milestone.percent ?? null, target_date: milestone.targetDate || null, trigger_condition: milestone.triggerCondition, notes: milestone.notes })));
      if (milestoneError) return res.status(500).json({ error: milestoneError.message });
    }
  } else if (p.milestones.length) {
    const { error: milestoneError } = await supabase.from("proposal_payment_milestones").insert(p.milestones.map((milestone) => ({ version_id: version.id, name: milestone.name, amount_dzd: milestone.amountDzd, percent: milestone.percent ?? null, target_date: milestone.targetDate || null, trigger_condition: milestone.triggerCondition, notes: milestone.notes })));
    if (milestoneError) return res.status(500).json({ error: milestoneError.message });
  }
  const { data: updated, error: updateError } = await supabase.from("proposals").update({ current_version_id: version.id, updated_at: new Date().toISOString() }).eq("id", proposal.id).select("*").single();
  if (updateError || !updated) return res.status(500).json({ error: updateError?.message || "Failed to finalize proposal" });
  await audit(req, "proposal", proposal.id, "created", { ...updated, version_id: version.id });
  res.status(201).json({ data: { ...updated, current_version: version, versions: [version] } });
});

admin.post("/proposals/:id/revisions", async (req: Request, res: Response) => {
  const parsed = proposalRevisionSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid proposal revision", details: parsed.error.flatten() });
  const p = parsed.data;
  const { data: proposal } = await supabase.from("proposals").select("id,status,current_version_id").eq("id", req.params.id).maybeSingle();
  if (!proposal) return res.status(404).json({ error: "Proposal not found" });
  if (proposal.status === "ACCEPTED") return res.status(409).json({ error: "Accepted proposals require a controlled change request" });
  const { data: previous } = await supabase.from("proposal_versions").select("version_number,total_amount,warranty_days,currency").eq("proposal_id", req.params.id).order("version_number", { ascending: false }).limit(1).maybeSingle();
  const { data: version, error } = await supabase.from("proposal_versions").insert({ proposal_id: req.params.id, version_number: Number(previous?.version_number || 0) + 1, status: "REVISION_REQUESTED", total_amount: p.totalAmount ?? previous?.total_amount ?? 0, warranty_days: p.warrantyDays ?? previous?.warranty_days ?? 30, currency: previous?.currency || "DZD", change_summary: p.changeSummary, created_by: actorId(req) }).select("*").single();
  if (error || !version) return res.status(500).json({ error: error?.message || "Failed to create proposal revision" });
  const translations = Object.entries(p.translations || {});
  if (translations.length) {
    const { error: translationError } = await supabase.from("proposal_translations").insert(translations.map(([locale, value]) => ({ version_id: version.id, locale, cover_title: value.coverTitle || "", executive_summary: value.executiveSummary || "", about_qodily: value.aboutQodily || "", project_vision: value.projectVision || "", objectives: value.objectives || [], scope: value.scope || {}, functional_requirements: value.functionalRequirements || [], non_functional_requirements: value.nonFunctionalRequirements || [], technology_architecture: value.technologyArchitecture || {}, client_responsibilities: value.clientResponsibilities || [], assumptions: value.assumptions || [], support_terms: value.supportTerms || "", closing_terms: value.closingTerms || "" })));
    if (translationError) return res.status(500).json({ error: translationError.message });
  }
  const { data: updated, error: updateError } = await supabase.from("proposals").update({ current_version_id: version.id, status: "REVISION_REQUESTED", updated_at: new Date().toISOString() }).eq("id", req.params.id).select("*").single();
  if (updateError || !updated) return res.status(500).json({ error: updateError?.message || "Failed to update proposal revision" });
  await audit(req, "proposal", proposal.id, "revision_created", { versionId: version.id, changeSummary: p.changeSummary });
  res.status(201).json({ data: { ...updated, current_version: version } });
});

admin.patch("/proposal-versions/:versionId/translations/:locale", async (req: Request, res: Response) => {
  const locale = String(req.params.locale);
  if (!["en", "fr", "ar"].includes(locale)) return res.status(400).json({ error: "Unsupported proposal language" });
  const parsed = proposalTranslationSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid proposal translation", details: parsed.error.flatten() });
  const p = parsed.data;
  const values = { version_id: String(req.params.versionId), locale, ...(p.coverTitle !== undefined ? { cover_title: p.coverTitle } : {}), ...(p.executiveSummary !== undefined ? { executive_summary: p.executiveSummary } : {}), ...(p.aboutQodily !== undefined ? { about_qodily: p.aboutQodily } : {}), ...(p.projectVision !== undefined ? { project_vision: p.projectVision } : {}), ...(p.objectives !== undefined ? { objectives: p.objectives } : {}), ...(p.scope !== undefined ? { scope: p.scope } : {}), ...(p.functionalRequirements !== undefined ? { functional_requirements: p.functionalRequirements } : {}), ...(p.nonFunctionalRequirements !== undefined ? { non_functional_requirements: p.nonFunctionalRequirements } : {}), ...(p.technologyArchitecture !== undefined ? { technology_architecture: p.technologyArchitecture } : {}), ...(p.clientResponsibilities !== undefined ? { client_responsibilities: p.clientResponsibilities } : {}), ...(p.assumptions !== undefined ? { assumptions: p.assumptions } : {}), ...(p.supportTerms !== undefined ? { support_terms: p.supportTerms } : {}), ...(p.closingTerms !== undefined ? { closing_terms: p.closingTerms } : {}), updated_at: new Date().toISOString() };
  const { data, error } = await supabase.from("proposal_translations").upsert(values, { onConflict: "version_id,locale" }).select("*").single();
  if (error || !data) return res.status(500).json({ error: error?.message || "Failed to save proposal translation" });
  await audit(req, "proposal_translation", data.id, "updated", data); res.json({ data });
});

admin.patch("/proposals/:id", async (req: Request, res: Response) => {
  const parsed = proposalSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid proposal", details: parsed.error.flatten() });
  const p = parsed.data;
  const { data: existingProposal } = await supabase.from("proposals").select("status").eq("id", req.params.id).maybeSingle();
  if (!existingProposal) return res.status(404).json({ error: "Proposal not found" });
  if (existingProposal.status === "ACCEPTED") return res.status(409).json({ error: "Accepted proposals are locked; create a new revision instead" });
  const patch = {
    ...(p.title !== undefined ? { title: p.title } : {}),
    ...(p.projectName !== undefined ? { project_name: p.projectName } : {}),
    ...(p.clientId !== undefined ? { client_id: p.clientId } : {}),
    ...(p.leadId !== undefined ? { lead_id: p.leadId } : {}),
    ...(p.primaryLanguage !== undefined ? { primary_language: p.primaryLanguage } : {}),
    ...(p.validUntil !== undefined ? { valid_until: p.validUntil || null } : {}),
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase.from("proposals").update(patch).eq("id", req.params.id).select("*").maybeSingle();
  if (error || !data) return res.status(404).json({ error: "Proposal not found" });
  await audit(req, "proposal", data.id, "updated", patch);
  res.json({ data });
});

admin.patch("/proposals/:id/status", async (req: Request, res: Response) => {
  const parsed = proposalStatusSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid proposal status", details: parsed.error.flatten() });
  const p = parsed.data;
  const { data: proposal, error: proposalError } = await supabase.from("proposals").select("id,current_version_id,status").eq("id", req.params.id).maybeSingle();
  if (proposalError || !proposal) return res.status(404).json({ error: "Proposal not found" });
  if (p.status === "ACCEPTED" && !p.acceptanceEvidence?.trim()) return res.status(400).json({ error: "Accepted proposals require acceptance evidence" });
  if (p.status === "ACCEPTED" && !p.acceptanceLanguage) return res.status(400).json({ error: "Choose the language accepted by the client" });
  if (["SENT", "CLIENT_REVIEW", "ACCEPTED"].includes(p.status) && proposal.current_version_id) {
    const { data: translations, error: translationError } = await supabase.from("proposal_translations").select("locale,executive_summary,project_vision,scope,client_responsibilities").eq("version_id", proposal.current_version_id);
    if (translationError) return res.status(500).json({ error: translationError.message });
    const byLocale = new Map((translations || []).map((row) => [row.locale, row]));
    const missing = (["en", "fr", "ar"] as const).filter((locale) => {
      const row = byLocale.get(locale);
      const scope = row?.scope as Record<string, unknown> | null | undefined;
      const responsibilities = row?.client_responsibilities as unknown[] | null | undefined;
      return !row || !String(row.executive_summary || "").trim() || !String(row.project_vision || "").trim() || !scope || Object.keys(scope).length === 0 || !responsibilities?.length;
    });
    if (missing.length) return res.status(409).json({ error: `Complete the mandatory translations before sending this proposal (${missing.join(", ")})` });
  }
  const now = new Date().toISOString();
  const { data, error } = await supabase.from("proposals").update({ status: p.status, updated_at: now }).eq("id", req.params.id).select("*").single();
  if (error || !data) return res.status(500).json({ error: error?.message || "Failed to update proposal status" });
  if (proposal.current_version_id) {
    await supabase.from("proposal_versions").update({
      status: p.status === "ACCEPTED" ? "ACCEPTED" : p.status === "REVISION_REQUESTED" ? "REVISION_REQUESTED" : p.status === "CLIENT_REVIEW" ? "CLIENT_REVIEW" : p.status === "SENT" ? "SENT" : "DRAFT",
      ...(p.status === "ACCEPTED" ? { accepted_at: now, accepted_language: p.acceptanceLanguage || null, acceptance_evidence: p.acceptanceEvidence || null } : {}),
    }).eq("id", proposal.current_version_id);
  }
  await audit(req, "proposal", data.id, "status_changed", { status: p.status, acceptanceLanguage: p.acceptanceLanguage || null });
  res.json({ data });
});

admin.post("/proposals/:id/convert-to-project", async (req: Request, res: Response) => {
  const { data: proposal, error: proposalError } = await supabase.from("proposals").select("*, version:proposal_versions!proposals_current_version_fk(*, translations:proposal_translations(*))").eq("id", req.params.id).maybeSingle();
  if (proposalError || !proposal) return res.status(404).json({ error: "Proposal not found" });
  if (proposal.status !== "ACCEPTED") return res.status(409).json({ error: "Only an accepted proposal can become a project" });
  if (!proposal.current_version_id || !proposal.version) return res.status(409).json({ error: "The accepted proposal version is missing" });
  const { data: existing } = await supabase.from("client_projects").select("id").eq("proposal_id", proposal.id).maybeSingle();
  if (existing) return res.status(409).json({ error: "This proposal is already linked to a project", projectId: existing.id });
  const { data: project, error } = await supabase.from("client_projects").insert({
    name: proposal.project_name,
    client_id: proposal.client_id || null,
    lead_id: proposal.lead_id || null,
    status: "AWAITING_DEPOSIT",
    progress_percent: 0,
    agreed_price: proposal.version.total_amount,
    currency: proposal.version.currency || "DZD",
    description: proposal.version.translations?.[0]?.executive_summary || "",
    proposal_id: proposal.id,
    proposal_version_id: proposal.current_version_id,
    warranty_days: proposal.version.warranty_days,
    deposit_status: "DUE",
    deposit_amount_dzd: 0,
  }).select("*").single();
  if (error || !project) return res.status(500).json({ error: error?.message || "Failed to convert proposal" });
  await audit(req, "client_project", project.id, "created_from_proposal", { proposalId: proposal.id, proposalVersionId: proposal.current_version_id });
  res.status(201).json({ data: project });
});

admin.get("/client-projects/:id/execution", async (req: Request, res: Response) => {
  // Default to the small phase list. The nested tree is an explicit opt-in.
  if (req.query.view !== "full") {
    const [projectResult, phasesResult] = await Promise.all([
      supabase.from("client_projects").select("id,name,status,progress_percent").eq("id", req.params.id).maybeSingle(),
      supabase.from("project_phases").select("id,project_id,phase_number,name,objective,description,status,progress_percent,price_dzd,starts_at,due_at").eq("project_id", req.params.id).order("phase_number", { ascending: true }),
    ]);
    if (projectResult.error || !projectResult.data) return res.status(404).json({ error: "Client project not found" });
    if (phasesResult.error) return res.status(500).json({ error: phasesResult.error.message });
    return res.json({ data: { project: projectResult.data, phases: phasesResult.data || [] } });
  }
  const [projectResult, phasesResult] = await Promise.all([
    supabase.from("client_projects").select("id,name,status,progress_percent").eq("id", req.params.id).maybeSingle(),
    supabase.from("project_phases").select("id,project_id,phase_number,name,objective,description,status,progress_percent,price_dzd,starts_at,due_at,deliverables:project_deliverables(id,phase_id,title,description,output_format,acceptance_criteria,required,status,current_version,client_notes,accepted_at),tasks:project_tasks(id,project_id,phase_id,deliverable_id,title,description,task_type,priority,status,assignee_id,target_at,weight,blocker_reason,completion_summary,assignee:freelancers(id,name,email))").eq("project_id", req.params.id).order("phase_number", { ascending: true }),
  ]);
  if (projectResult.error || !projectResult.data) return res.status(404).json({ error: "Client project not found" });
  if (phasesResult.error) return res.status(500).json({ error: phasesResult.error.message });
  res.json({ data: { project: projectResult.data, phases: phasesResult.data || [] } });
});

admin.get("/client-projects/:id/execution/phases/:phaseId", async (req: Request, res: Response) => {
  const { data, error } = await supabase
    .from("project_phases")
    .select("id,project_id,phase_number,name,objective,description,status,progress_percent,price_dzd,starts_at,due_at,deliverables:project_deliverables(id,phase_id,title,description,output_format,acceptance_criteria,required,status,current_version,client_notes,accepted_at),tasks:project_tasks(id,project_id,phase_id,deliverable_id,title,description,task_type,priority,status,assignee_id,target_at,weight,blocker_reason,completion_summary,assignee:freelancers(id,name,email))")
    .eq("id", req.params.phaseId)
    .eq("project_id", req.params.id)
    .maybeSingle();
  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: "Project phase not found" });
  res.json({ data });
});

admin.post("/client-projects/:id/phases", async (req: Request, res: Response) => {
  const parsed = projectPhaseSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid project phase", details: parsed.error.flatten() });
  const p = parsed.data;
  const { data: project } = await supabase.from("client_projects").select("id").eq("id", req.params.id).maybeSingle();
  if (!project) return res.status(404).json({ error: "Client project not found" });
  const { data, error } = await supabase.from("project_phases").insert({
    project_id: req.params.id,
    phase_number: p.phaseNumber,
    name: p.name,
    objective: p.objective,
    description: p.description,
    status: p.status,
    progress_percent: p.progressPercent,
    price_dzd: p.priceDzd,
    starts_at: p.startsAt || null,
    due_at: p.dueAt || null,
    notes: p.notes,
    created_by: actorId(req),
  }).select("*").single();
  if (error || !data) return res.status(500).json({ error: error?.message || "Failed to create project phase" });
  await audit(req, "project_phase", data.id, "created", data);
  res.status(201).json({ data });
});

admin.patch("/project-phases/:id", async (req: Request, res: Response) => {
  const parsed = projectPhaseSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid project phase", details: parsed.error.flatten() });
  const p = parsed.data;
  if (p.status !== undefined) {
    const { data: current } = await supabase.from("project_phases").select("status").eq("id", req.params.id).maybeSingle();
    if (!current) return res.status(404).json({ error: "Project phase not found" });
    if (!transitionAllowed(phaseTransitions, String(current.status), p.status)) return res.status(409).json({ error: `Phase cannot move from ${current.status} to ${p.status}` });
    if (["APPROVED", "COMPLETED"].includes(p.status)) {
      const { data: deliverables, error: deliverableError } = await supabase.from("project_deliverables").select("status,required").eq("phase_id", req.params.id);
      if (deliverableError) return res.status(500).json({ error: deliverableError.message });
      const pendingRequired = (deliverables || []).filter((item) => item.required !== false && item.status !== "ACCEPTED");
      if (pendingRequired.length) return res.status(409).json({ error: "All required deliverables must be client-accepted before approving this phase" });
    }
  }
  const patch = {
    ...(p.phaseNumber !== undefined ? { phase_number: p.phaseNumber } : {}),
    ...(p.name !== undefined ? { name: p.name } : {}),
    ...(p.objective !== undefined ? { objective: p.objective } : {}),
    ...(p.description !== undefined ? { description: p.description } : {}),
    ...(p.status !== undefined ? { status: p.status } : {}),
    ...(p.progressPercent !== undefined ? { progress_percent: p.progressPercent } : {}),
    ...(p.priceDzd !== undefined ? { price_dzd: p.priceDzd } : {}),
    ...(p.startsAt !== undefined ? { starts_at: p.startsAt || null } : {}),
    ...(p.dueAt !== undefined ? { due_at: p.dueAt || null } : {}),
    ...(p.notes !== undefined ? { notes: p.notes } : {}),
    ...(p.status === "APPROVED" || p.status === "COMPLETED" ? { approved_at: new Date().toISOString(), approved_by: actorId(req) } : {}),
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase.from("project_phases").update(patch).eq("id", req.params.id).select("*").maybeSingle();
  if (error || !data) return res.status(404).json({ error: "Project phase not found" });
  await audit(req, "project_phase", data.id, "updated", patch);
  res.json({ data });
});

admin.post("/project-phases/:id/deliverables", async (req: Request, res: Response) => {
  const parsed = projectDeliverableSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid deliverable", details: parsed.error.flatten() });
  const p = parsed.data;
  const { data: phase } = await supabase.from("project_phases").select("id").eq("id", req.params.id).maybeSingle();
  if (!phase) return res.status(404).json({ error: "Project phase not found" });
  const { data, error } = await supabase.from("project_deliverables").insert({ phase_id: req.params.id, title: p.title, description: p.description, output_format: p.outputFormat, acceptance_criteria: p.acceptanceCriteria, client_inputs: p.clientInputs, required: p.required, created_by: actorId(req) }).select("*").single();
  if (error || !data) return res.status(500).json({ error: error?.message || "Failed to create deliverable" });
  await audit(req, "project_deliverable", data.id, "created", data);
  res.status(201).json({ data });
});

admin.post("/project-phases/:id/tasks", async (req: Request, res: Response) => {
  const parsed = projectTaskSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid task", details: parsed.error.flatten() });
  const p = parsed.data;
  const { data: phase } = await supabase.from("project_phases").select("id,project_id").eq("id", req.params.id).maybeSingle();
  if (!phase) return res.status(404).json({ error: "Project phase not found" });
  const { data, error } = await supabase.from("project_tasks").insert({
    project_id: phase.project_id,
    phase_id: req.params.id,
    deliverable_id: p.deliverableId || null,
    title: p.title,
    description: p.description,
    task_type: p.taskType,
    priority: p.priority,
    status: p.status,
    assignee_id: p.assigneeId || null,
    target_at: p.targetAt || null,
    weight: p.weight,
    dependencies: p.dependencies,
    acceptance_criteria: p.acceptanceCriteria,
    blocker_reason: p.blockerReason || null,
    completion_summary: p.completionSummary || null,
    created_by: actorId(req),
  }).select("*, assignee:freelancers(id,name,email)").single();
  if (error || !data) return res.status(500).json({ error: error?.message || "Failed to create task" });
  await audit(req, "project_task", data.id, "created", data);
  res.status(201).json({ data });
});

admin.patch("/project-tasks/:id", async (req: Request, res: Response) => {
  const parsed = projectTaskSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid task", details: parsed.error.flatten() });
  const p = parsed.data;
  if (p.status !== undefined) {
    const { data: current } = await supabase.from("project_tasks").select("status").eq("id", req.params.id).maybeSingle();
    if (!current) return res.status(404).json({ error: "Project task not found" });
    if (!transitionAllowed(taskTransitions, String(current.status), p.status)) return res.status(409).json({ error: `Task cannot move from ${current.status} to ${p.status}` });
  }
  const patch = {
    ...(p.title !== undefined ? { title: p.title } : {}),
    ...(p.description !== undefined ? { description: p.description } : {}),
    ...(p.taskType !== undefined ? { task_type: p.taskType } : {}),
    ...(p.priority !== undefined ? { priority: p.priority } : {}),
    ...(p.status !== undefined ? { status: p.status, ...(p.status === "DONE" ? { completed_at: new Date().toISOString() } : {}) } : {}),
    ...(p.deliverableId !== undefined ? { deliverable_id: p.deliverableId || null } : {}),
    ...(p.assigneeId !== undefined ? { assignee_id: p.assigneeId || null } : {}),
    ...(p.targetAt !== undefined ? { target_at: p.targetAt || null } : {}),
    ...(p.weight !== undefined ? { weight: p.weight } : {}),
    ...(p.dependencies !== undefined ? { dependencies: p.dependencies } : {}),
    ...(p.acceptanceCriteria !== undefined ? { acceptance_criteria: p.acceptanceCriteria } : {}),
    ...(p.blockerReason !== undefined ? { blocker_reason: p.blockerReason || null } : {}),
    ...(p.completionSummary !== undefined ? { completion_summary: p.completionSummary || null } : {}),
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase.from("project_tasks").update(patch).eq("id", req.params.id).select("*, assignee:freelancers(id,name,email)").maybeSingle();
  if (error || !data) return res.status(404).json({ error: "Project task not found" });
  await audit(req, "project_task", data.id, "updated", patch);
  res.json({ data });
});

admin.patch("/client-projects/:id/deposit", async (req: Request, res: Response) => {
  const parsed = projectDepositSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid deposit record", details: parsed.error.flatten() });
  const p = parsed.data;
  const { data: current } = await supabase.from("client_projects").select("id,status,deposit_status,deposit_amount_dzd").eq("id", req.params.id).maybeSingle();
  if (!current) return res.status(404).json({ error: "Client project not found" });
  if (p.status === "VERIFIED" && !p.reason.trim()) return res.status(400).json({ error: "A verification note is required" });
  const patch = { deposit_status: p.status, deposit_amount_dzd: p.amountDzd, updated_at: new Date().toISOString() };
  const { data, error } = await supabase.from("client_projects").update(patch).eq("id", req.params.id).select("*").single();
  if (error || !data) return res.status(500).json({ error: error?.message || "Failed to update deposit" });
  if (p.status === "VERIFIED" && ["AWAITING_DEPOSIT", "PLANNING"].includes(String(current.status))) await supabase.from("client_projects").update({ status: "ACTIVE", updated_at: new Date().toISOString() }).eq("id", req.params.id);
  await audit(req, "client_project", data.id, "deposit_updated", { ...patch, method: p.method || null, paidAt: p.paidAt || null, note: p.note, reason: p.reason });
  res.json({ data });
});

admin.get("/client-projects/:id/workspace", async (req: Request, res: Response) => {
  const projectId = req.params.id;
  const requestedTab = typeof req.query.tab === "string" ? req.query.tab : "overview";
  const groupEmpty = { project: null, phases: [], changeRequests: [], meetings: [], communications: [], decisions: [], delays: [], milestones: [], transactions: [], closeout: null, supportRequests: [] };

  // Group reads keep the browser on one request while preserving the existing
  // response shape. This removes client-side request fan-out without forcing
  // the UI to know how the underlying tables are split.
  if (["delivery", "communication", "payments", "closeout"].includes(requestedTab)) {
    const queries = requestedTab === "delivery"
      ? [
          supabase.from("project_phases").select("id,project_id,phase_number,name,deliverables:project_deliverables(id,phase_id,title,description,output_format,acceptance_criteria,required,status,current_version,client_notes,accepted_at)").eq("project_id", projectId).order("phase_number", { ascending: true }),
          supabase.from("project_change_requests").select("id,project_id,phase_id,title,description,kind,status,impact_summary,price_impact_dzd,timeline_impact_days,warranty_impact,requested_by,approved_by,approved_at,created_by,created_at,updated_at").eq("project_id", projectId).order("updated_at", { ascending: false }),
          supabase.from("project_delays").select("id,project_id,phase_id,reason,owner_type,days,original_target,revised_target,source_type,source_id,created_by,created_at").eq("project_id", projectId).order("created_at", { ascending: false }),
          supabase.from("project_decisions").select("id,project_id,phase_id,title,context,options,decision,approver,decided_at,impact,evidence,created_by,created_at").eq("project_id", projectId).order("decided_at", { ascending: false }),
        ]
      : requestedTab === "communication"
        ? [
            supabase.from("project_meetings").select("id,project_id,phase_id,task_id,meeting_at,meeting_type,location_or_link,participants,agenda,notes,decisions,action_items,follow_up_at,attachments,created_by,created_at").eq("project_id", projectId).order("meeting_at", { ascending: false }),
            supabase.from("project_communications").select("id,project_id,phase_id,task_id,channel,communicated_at,sender,recipients,summary,exact_request,response_status,owner_id,follow_up_at,attachments,created_by,created_at").eq("project_id", projectId).order("communicated_at", { ascending: false }),
          ]
        : requestedTab === "payments"
          ? [
              supabase.from("project_payment_milestones").select("id,project_id,phase_id,name,amount_dzd,target_date,trigger_condition,status,invoice_reference,notes,created_by,created_at,updated_at").eq("project_id", projectId).order("target_date", { ascending: true }),
              supabase.from("project_payment_transactions").select("id,project_id,milestone_id,amount_dzd,paid_at,method,reference,proof_url,note,status,recorded_by,verified_by,verified_at,edit_reason,created_at,updated_at").eq("project_id", projectId).order("paid_at", { ascending: false }),
            ]
          : [
              supabase.from("project_closeouts").select("*").eq("project_id", projectId).maybeSingle(),
              supabase.from("project_support_requests").select("id,project_id,title,description,status,submitted_at,warranty_eligible,warranty_reason,response_target_at,resolution_target_at,resolved_at,notes,created_by,updated_at").eq("project_id", projectId).order("submitted_at", { ascending: false }),
            ];
    const results = await Promise.all(queries);
    const failed = results.find((result) => result.error);
    if (failed?.error) return res.status(500).json({ error: failed.error.message });
    const data = { ...groupEmpty } as Record<string, unknown>;
    if (requestedTab === "delivery") {
      data.phases = results[0].data || [];
      data.changeRequests = results[1].data || [];
      data.delays = results[2].data || [];
      data.decisions = results[3].data || [];
    } else if (requestedTab === "communication") {
      data.meetings = results[0].data || [];
      data.communications = results[1].data || [];
    } else if (requestedTab === "payments") {
      data.milestones = results[0].data || [];
      data.transactions = results[1].data || [];
    } else {
      data.closeout = results[0].data || null;
      data.supportRequests = results[1].data || [];
    }
    return res.json({ data });
  }
  if (requestedTab !== "all") {
    const selectedResult = requestedTab === "overview"
        ? Promise.all([
            supabase.from("project_phases").select("id", { count: "exact", head: true }).eq("project_id", projectId),
            supabase.from("project_change_requests").select("id", { count: "exact", head: true }).eq("project_id", projectId),
            supabase.from("project_meetings").select("id", { count: "exact", head: true }).eq("project_id", projectId),
            supabase.from("project_payment_transactions").select("id", { count: "exact", head: true }).eq("project_id", projectId),
          ])
        : requestedTab === "approvals"
          ? supabase.from("project_phases").select("id,project_id,phase_number,name,deliverables:project_deliverables(id,phase_id,title,description,output_format,acceptance_criteria,required,status,current_version,client_notes,accepted_at)").eq("project_id", projectId).order("phase_number", { ascending: true })
          : requestedTab === "changes"
            ? supabase.from("project_change_requests").select("id,project_id,phase_id,title,description,kind,status,impact_summary,price_impact_dzd,timeline_impact_days,warranty_impact,requested_by,approved_by,approved_at,created_by,created_at,updated_at").eq("project_id", projectId).order("updated_at", { ascending: false })
            : requestedTab === "meetings"
              ? supabase.from("project_meetings").select("id,project_id,phase_id,task_id,meeting_at,meeting_type,location_or_link,participants,agenda,notes,decisions,action_items,follow_up_at,attachments,created_by,created_at").eq("project_id", projectId).order("meeting_at", { ascending: false })
              : requestedTab === "communications"
                ? supabase.from("project_communications").select("id,project_id,phase_id,task_id,channel,communicated_at,sender,recipients,summary,exact_request,response_status,owner_id,follow_up_at,attachments,created_by,created_at").eq("project_id", projectId).order("communicated_at", { ascending: false })
                : requestedTab === "decisions"
                  ? supabase.from("project_decisions").select("id,project_id,phase_id,title,context,options,decision,approver,decided_at,impact,evidence,created_by,created_at").eq("project_id", projectId).order("decided_at", { ascending: false })
                  : requestedTab === "delays"
                    ? supabase.from("project_delays").select("id,project_id,phase_id,reason,owner_type,days,original_target,revised_target,source_type,source_id,created_by,created_at").eq("project_id", projectId).order("created_at", { ascending: false })
                    : requestedTab === "payments"
                      ? Promise.all([
                          supabase.from("project_payment_milestones").select("id,project_id,phase_id,name,amount_dzd,target_date,trigger_condition,status,invoice_reference,notes,created_by,created_at,updated_at").eq("project_id", projectId).order("target_date", { ascending: true }),
                          supabase.from("project_payment_transactions").select("id,project_id,milestone_id,amount_dzd,paid_at,method,reference,proof_url,note,status,recorded_by,verified_by,verified_at,edit_reason,created_at,updated_at").eq("project_id", projectId).order("paid_at", { ascending: false }),
                        ])
                      : requestedTab === "activity"
                        ? Promise.all([
                            supabase.from("project_meetings").select("id,meeting_at,meeting_type,notes").eq("project_id", projectId).order("meeting_at", { ascending: false }),
                            supabase.from("project_communications").select("id,communicated_at,channel,sender,summary,exact_request").eq("project_id", projectId).order("communicated_at", { ascending: false }),
                            supabase.from("project_decisions").select("id,title,decision,approver,decided_at,impact").eq("project_id", projectId).order("decided_at", { ascending: false }),
                          ])
                      : requestedTab === "closeout"
                        ? supabase.from("project_closeouts").select("*").eq("project_id", projectId).maybeSingle()
                        : requestedTab === "support"
                          ? supabase.from("project_support_requests").select("id,project_id,title,description,status,submitted_at,warranty_eligible,warranty_reason,response_target_at,resolution_target_at,resolved_at,notes,created_by,updated_at").eq("project_id", projectId).order("submitted_at", { ascending: false })
                          : Promise.resolve({ data: null, error: { message: `Unknown workspace tab: ${requestedTab}` } });
    const empty = { project: null, phases: [], changeRequests: [], meetings: [], communications: [], decisions: [], delays: [], milestones: [], transactions: [], closeout: null, supportRequests: [] };
    const resolvedResult = await selectedResult;
    if (requestedTab === "overview") {
      const results = Array.isArray(resolvedResult) ? resolvedResult as Array<{ count?: number | null; error?: { message: string } | null }> : [];
      const failed = results.find((result) => result.error);
      if (!results.length) return res.status(500).json({ error: "Overview workspace response was invalid" });
      if (failed?.error) return res.status(500).json({ error: failed.error.message });
      return res.json({ data: { ...empty, overview: { phaseCount: results[0]?.count || 0, changeCount: results[1]?.count || 0, meetingCount: results[2]?.count || 0, paymentCount: results[3]?.count || 0 } } });
    }
    if (requestedTab === "payments") {
      const results = Array.isArray(resolvedResult) ? resolvedResult as Array<{ data: unknown[] | null; error?: { message: string } | null }> : [];
      const failed = results.find((result) => result.error);
      if (!results.length) return res.status(500).json({ error: "Payment workspace response was invalid" });
      if (failed?.error) return res.status(500).json({ error: failed.error.message });
      return res.json({ data: { ...empty, milestones: results[0]?.data || [], transactions: results[1]?.data || [] } });
    }
    if (requestedTab === "activity") {
      const results = Array.isArray(resolvedResult) ? resolvedResult as Array<{ data: unknown[] | null; error?: { message: string } | null }> : [];
      const failed = results.find((result) => result.error);
      if (!results.length) return res.status(500).json({ error: "Activity workspace response was invalid" });
      if (failed?.error) return res.status(500).json({ error: failed.error.message });
      return res.json({ data: { ...empty, meetings: results[0]?.data || [], communications: results[1]?.data || [], decisions: results[2]?.data || [] } });
    }
    const result = resolvedResult as unknown as { data: unknown | null; error?: { message: string } | null };
    if (result.error) return res.status(500).json({ error: result.error.message });
    const data = result.data;
    if (requestedTab === "approvals") return res.json({ data: { ...empty, phases: data || [] } });
    if (requestedTab === "changes") return res.json({ data: { ...empty, changeRequests: data || [] } });
    if (requestedTab === "meetings") return res.json({ data: { ...empty, meetings: data || [] } });
    if (requestedTab === "communications") return res.json({ data: { ...empty, communications: data || [] } });
    if (requestedTab === "decisions") return res.json({ data: { ...empty, decisions: data || [] } });
    if (requestedTab === "delays") return res.json({ data: { ...empty, delays: data || [] } });
    if (requestedTab === "closeout") return res.json({ data: { ...empty, closeout: data || null } });
    if (requestedTab === "support") return res.json({ data: { ...empty, supportRequests: data || [] } });
  }
  const [projectResult, phasesResult, changesResult, meetingsResult, communicationsResult, decisionsResult, delaysResult, milestonesResult, transactionsResult, closeoutResult, supportResult] = await Promise.all([
    supabase.from("client_projects").select("*, client:clients(*), lead:contact_requests(id,name,email,company)").eq("id", projectId).maybeSingle(),
    supabase.from("project_phases").select("*, deliverables:project_deliverables(*, versions:project_deliverable_versions(*), approvals:project_deliverable_approvals(*)), tasks:project_tasks(*, assignee:freelancers(id,name,email))").eq("project_id", projectId).order("phase_number", { ascending: true }),
    supabase.from("project_change_requests").select("*").eq("project_id", projectId).order("updated_at", { ascending: false }),
    supabase.from("project_meetings").select("*").eq("project_id", projectId).order("meeting_at", { ascending: false }),
    supabase.from("project_communications").select("*").eq("project_id", projectId).order("communicated_at", { ascending: false }),
    supabase.from("project_decisions").select("*").eq("project_id", projectId).order("decided_at", { ascending: false }),
    supabase.from("project_delays").select("*").eq("project_id", projectId).order("created_at", { ascending: false }),
    supabase.from("project_payment_milestones").select("*").eq("project_id", projectId).order("target_date", { ascending: true }),
    supabase.from("project_payment_transactions").select("*").eq("project_id", projectId).order("paid_at", { ascending: false }),
    supabase.from("project_closeouts").select("*").eq("project_id", projectId).maybeSingle(),
    supabase.from("project_support_requests").select("*").eq("project_id", projectId).order("submitted_at", { ascending: false }),
  ]);
  if (projectResult.error || !projectResult.data) return res.status(404).json({ error: "Client project not found" });
  const failed = [phasesResult, changesResult, meetingsResult, communicationsResult, decisionsResult, delaysResult, milestonesResult, transactionsResult, closeoutResult, supportResult].find((result) => result.error);
  if (failed?.error) return res.status(500).json({ error: failed.error.message });
  res.json({ data: { project: projectResult.data, phases: phasesResult.data || [], changeRequests: changesResult.data || [], meetings: meetingsResult.data || [], communications: communicationsResult.data || [], decisions: decisionsResult.data || [], delays: delaysResult.data || [], milestones: milestonesResult.data || [], transactions: transactionsResult.data || [], closeout: closeoutResult.data || null, supportRequests: supportResult.data || [] } });
});

admin.get("/client-projects/:id/report", async (req: Request, res: Response) => {
  const projectId = req.params.id;
  const [projectResult, phasesResult, milestonesResult, transactionsResult, changesResult, delaysResult] = await Promise.all([
    supabase.from("client_projects").select("id,name,status,progress_percent,agreed_price,currency,warranty_days,warranty_started_at,due_at").eq("id", projectId).maybeSingle(),
    supabase.from("project_phases").select("id,status,progress_percent,tasks:project_tasks(id,status,weight)").eq("project_id", projectId),
    supabase.from("project_payment_milestones").select("id,amount_dzd,status,target_date").eq("project_id", projectId),
    supabase.from("project_payment_transactions").select("id,amount_dzd,status,paid_at").eq("project_id", projectId),
    supabase.from("project_change_requests").select("id,status,kind,price_impact_dzd,timeline_impact_days").eq("project_id", projectId),
    supabase.from("project_delays").select("id,owner_type,days,reason").eq("project_id", projectId),
  ]);
  if (projectResult.error || !projectResult.data) return res.status(404).json({ error: "Client project not found" });
  const failed = [phasesResult, milestonesResult, transactionsResult, changesResult, delaysResult].find((result) => result.error); if (failed?.error) return res.status(500).json({ error: failed.error.message });
  const phases = phasesResult.data || []; const milestones = milestonesResult.data || []; const transactions = transactionsResult.data || [];
  const paid = transactions.filter((transaction) => transaction.status === "VERIFIED").reduce((sum, transaction) => sum + Number(transaction.amount_dzd || 0), 0);
  res.json({ data: { project: projectResult.data, phaseCount: phases.length, completedPhases: phases.filter((phase) => ["APPROVED", "COMPLETED"].includes(String(phase.status))).length, taskCount: phases.reduce((sum, phase) => sum + ((phase.tasks as Array<Record<string, unknown>> | null)?.length || 0), 0), completedTasks: phases.reduce((sum, phase) => sum + (((phase.tasks as Array<Record<string, unknown>> | null) || []).filter((task) => task.status === "DONE").length), 0), milestones, transactions, paidAmountDzd: paid, remainingAmountDzd: Math.max(0, Number(projectResult.data.agreed_price || 0) - paid), openChanges: (changesResult.data || []).filter((change) => !["COMPLETED", "REJECTED", "CANCELLED"].includes(String(change.status))), delays: delaysResult.data || [] } });
});

admin.post("/project-deliverables/:id/approvals", async (req: Request, res: Response) => {
  const parsed = deliverableApprovalSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid deliverable approval", details: parsed.error.flatten() });
  const p = parsed.data;
  const statusByDecision = { INTERNAL_APPROVED: "READY_FOR_CLIENT", INTERNAL_CHANGES: "INTERNAL_REVIEW", CLIENT_ACCEPTED: "ACCEPTED", CLIENT_CHANGES: "CHANGES_REQUESTED" } as const;
  const { data: deliverable } = await supabase.from("project_deliverables").select("id,status").eq("id", req.params.id).maybeSingle();
  if (!deliverable) return res.status(404).json({ error: "Deliverable not found" });
  if (p.decision === "CLIENT_ACCEPTED" && !["READY_FOR_CLIENT", "CLIENT_REVIEW", "RESUBMITTED"].includes(String(deliverable.status))) return res.status(409).json({ error: "The deliverable must pass internal review before client acceptance" });
  if (p.decision === "CLIENT_ACCEPTED" && !p.evidence?.trim()) return res.status(400).json({ error: "Client acceptance requires evidence" });
  if (p.decision === "CLIENT_CHANGES" && !["CLIENT_REVIEW", "RESUBMITTED"].includes(String(deliverable.status))) return res.status(409).json({ error: "The deliverable is not currently awaiting client feedback" });
  const { data: approval, error } = await supabase.from("project_deliverable_approvals").insert({ deliverable_id: req.params.id, version_id: p.versionId || null, decision: p.decision, actor_name: p.actorName, actor_id: actorId(req), channel: p.channel, notes: p.notes, evidence: p.evidence || null }).select("*").single();
  if (error || !approval) return res.status(500).json({ error: error?.message || "Failed to record approval" });
  const update = { status: statusByDecision[p.decision], ...(p.decision === "CLIENT_ACCEPTED" ? { accepted_at: new Date().toISOString(), accepted_by: actorId(req), client_notes: p.notes } : { client_notes: p.notes }), updated_at: new Date().toISOString() };
  await supabase.from("project_deliverables").update(update).eq("id", req.params.id);
  await audit(req, "project_deliverable", String(req.params.id), "approval_recorded", { approval, update });
  res.status(201).json({ data: approval });
});

admin.post("/client-projects/:id/change-requests", async (req: Request, res: Response) => {
  const parsed = projectChangeRequestSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid change request", details: parsed.error.flatten() });
  const p = parsed.data;
  const { data, error } = await supabase.from("project_change_requests").insert({ project_id: req.params.id, phase_id: p.phaseId || null, title: p.title, description: p.description, kind: p.kind, status: p.status, impact_summary: p.impactSummary, price_impact_dzd: p.priceImpactDzd, timeline_impact_days: p.timelineImpactDays, warranty_impact: p.warrantyImpact, requested_by: p.requestedBy, created_by: actorId(req) }).select("*").single();
  if (error || !data) return res.status(500).json({ error: error?.message || "Failed to create change request" });
  await audit(req, "project_change_request", data.id, "created", data); res.status(201).json({ data });
});

admin.patch("/project-change-requests/:id", async (req: Request, res: Response) => {
  const parsed = projectChangeRequestSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid change request", details: parsed.error.flatten() });
  const p = parsed.data;
  const patch = { ...(p.phaseId !== undefined ? { phase_id: p.phaseId || null } : {}), ...(p.title !== undefined ? { title: p.title } : {}), ...(p.description !== undefined ? { description: p.description } : {}), ...(p.kind !== undefined ? { kind: p.kind } : {}), ...(p.status !== undefined ? { status: p.status, ...(p.status === "APPROVED" ? { approved_by: actorId(req), approved_at: new Date().toISOString() } : {}) } : {}), ...(p.impactSummary !== undefined ? { impact_summary: p.impactSummary } : {}), ...(p.priceImpactDzd !== undefined ? { price_impact_dzd: p.priceImpactDzd } : {}), ...(p.timelineImpactDays !== undefined ? { timeline_impact_days: p.timelineImpactDays } : {}), ...(p.warrantyImpact !== undefined ? { warranty_impact: p.warrantyImpact } : {}), ...(p.requestedBy !== undefined ? { requested_by: p.requestedBy } : {}), updated_at: new Date().toISOString() };
  const { data, error } = await supabase.from("project_change_requests").update(patch).eq("id", req.params.id).select("*").maybeSingle();
  if (error || !data) return res.status(404).json({ error: "Change request not found" });
  await audit(req, "project_change_request", data.id, "updated", patch); res.json({ data });
});

admin.post("/client-projects/:id/meetings", async (req: Request, res: Response) => {
  const parsed = projectMeetingSchema.safeParse(req.body); if (!parsed.success) return res.status(400).json({ error: "Invalid meeting", details: parsed.error.flatten() }); const p = parsed.data;
  const { data, error } = await supabase.from("project_meetings").insert({ project_id: req.params.id, phase_id: p.phaseId || null, task_id: p.taskId || null, meeting_at: p.meetingAt, meeting_type: p.meetingType, location_or_link: p.locationOrLink, participants: p.participants, agenda: p.agenda, notes: p.notes, decisions: p.decisions, action_items: p.actionItems, follow_up_at: p.followUpAt || null, attachments: p.attachments, created_by: actorId(req) }).select("*").single();
  if (error || !data) return res.status(500).json({ error: error?.message || "Failed to create meeting" }); await audit(req, "project_meeting", data.id, "created", data); res.status(201).json({ data });
});

admin.post("/client-projects/:id/communications", async (req: Request, res: Response) => {
  const parsed = projectCommunicationSchema.safeParse(req.body); if (!parsed.success) return res.status(400).json({ error: "Invalid communication", details: parsed.error.flatten() }); const p = parsed.data;
  const { data, error } = await supabase.from("project_communications").insert({ project_id: req.params.id, phase_id: p.phaseId || null, task_id: p.taskId || null, channel: p.channel, communicated_at: p.communicatedAt, sender: p.sender, recipients: p.recipients, summary: p.summary, exact_request: p.exactRequest, response_status: p.responseStatus, owner_id: p.ownerId || null, follow_up_at: p.followUpAt || null, attachments: p.attachments, created_by: actorId(req) }).select("*").single();
  if (error || !data) return res.status(500).json({ error: error?.message || "Failed to create communication" }); await audit(req, "project_communication", data.id, "created", data); res.status(201).json({ data });
});

admin.post("/client-projects/:id/decisions", async (req: Request, res: Response) => {
  const parsed = projectDecisionSchema.safeParse(req.body); if (!parsed.success) return res.status(400).json({ error: "Invalid decision", details: parsed.error.flatten() }); const p = parsed.data;
  const { data, error } = await supabase.from("project_decisions").insert({ project_id: req.params.id, phase_id: p.phaseId || null, title: p.title, context: p.context, options: p.options, decision: p.decision, approver: p.approver, decided_at: p.decidedAt || new Date().toISOString(), impact: p.impact, evidence: p.evidence || null, created_by: actorId(req) }).select("*").single();
  if (error || !data) return res.status(500).json({ error: error?.message || "Failed to create decision" }); await audit(req, "project_decision", data.id, "created", data); res.status(201).json({ data });
});

admin.post("/client-projects/:id/delays", async (req: Request, res: Response) => {
  const parsed = projectDelaySchema.safeParse(req.body); if (!parsed.success) return res.status(400).json({ error: "Invalid delay", details: parsed.error.flatten() }); const p = parsed.data;
  const { data, error } = await supabase.from("project_delays").insert({ project_id: req.params.id, phase_id: p.phaseId || null, reason: p.reason, owner_type: p.ownerType, days: p.days, original_target: p.originalTarget || null, revised_target: p.revisedTarget || null, source_type: p.sourceType || null, source_id: p.sourceId || null, created_by: actorId(req) }).select("*").single();
  if (error || !data) return res.status(500).json({ error: error?.message || "Failed to record delay" }); await audit(req, "project_delay", data.id, "created", data); res.status(201).json({ data });
});

admin.post("/client-projects/:id/payment-milestones", async (req: Request, res: Response) => {
  const parsed = projectPaymentMilestoneSchema.safeParse(req.body); if (!parsed.success) return res.status(400).json({ error: "Invalid payment milestone", details: parsed.error.flatten() }); const p = parsed.data;
  const { data, error } = await supabase.from("project_payment_milestones").insert({ project_id: req.params.id, phase_id: p.phaseId || null, name: p.name, amount_dzd: p.amountDzd, target_date: p.targetDate || null, trigger_condition: p.triggerCondition, status: p.status, invoice_reference: p.invoiceReference || null, notes: p.notes, created_by: actorId(req) }).select("*").single();
  if (error || !data) return res.status(500).json({ error: error?.message || "Failed to create payment milestone" }); await audit(req, "project_payment_milestone", data.id, "created", data); res.status(201).json({ data });
});

admin.patch("/project-payment-milestones/:id", async (req: Request, res: Response) => {
  const parsed = projectPaymentMilestoneSchema.partial().safeParse(req.body); if (!parsed.success) return res.status(400).json({ error: "Invalid payment milestone", details: parsed.error.flatten() }); const p = parsed.data;
  const patch = { ...(p.phaseId !== undefined ? { phase_id: p.phaseId || null } : {}), ...(p.name !== undefined ? { name: p.name } : {}), ...(p.amountDzd !== undefined ? { amount_dzd: p.amountDzd } : {}), ...(p.targetDate !== undefined ? { target_date: p.targetDate || null } : {}), ...(p.triggerCondition !== undefined ? { trigger_condition: p.triggerCondition } : {}), ...(p.status !== undefined ? { status: p.status } : {}), ...(p.invoiceReference !== undefined ? { invoice_reference: p.invoiceReference || null } : {}), ...(p.notes !== undefined ? { notes: p.notes } : {}), updated_at: new Date().toISOString() };
  const { data, error } = await supabase.from("project_payment_milestones").update(patch).eq("id", req.params.id).select("*").maybeSingle(); if (error || !data) return res.status(404).json({ error: "Payment milestone not found" }); await audit(req, "project_payment_milestone", data.id, "updated", patch); res.json({ data });
});

admin.post("/client-projects/:id/payment-transactions", async (req: Request, res: Response) => {
  const parsed = projectPaymentTransactionSchema.safeParse(req.body); if (!parsed.success) return res.status(400).json({ error: "Invalid payment transaction", details: parsed.error.flatten() }); const p = parsed.data;
  if (p.status === "VERIFIED" && !p.editReason?.trim()) return res.status(400).json({ error: "A verification reason is required" });
  const { data, error } = await supabase.from("project_payment_transactions").insert({ project_id: req.params.id, milestone_id: p.milestoneId || null, amount_dzd: p.amountDzd, paid_at: p.paidAt, method: p.method, reference: p.reference || null, proof_url: p.proofUrl || null, note: p.note, status: p.status, recorded_by: actorId(req), ...(p.status === "VERIFIED" ? { verified_by: actorId(req), verified_at: new Date().toISOString() } : {}) }).select("*").single();
  if (error || !data) return res.status(500).json({ error: error?.message || "Failed to record payment" }); await audit(req, "project_payment_transaction", data.id, "created", data); res.status(201).json({ data });
});

admin.patch("/project-payment-transactions/:id", async (req: Request, res: Response) => {
  const parsed = projectPaymentTransactionSchema.partial().safeParse(req.body); if (!parsed.success) return res.status(400).json({ error: "Invalid payment transaction", details: parsed.error.flatten() }); const p = parsed.data;
  if (p.status === "VERIFIED" && !p.editReason?.trim()) return res.status(400).json({ error: "A verification reason is required" });
  const patch = { ...(p.milestoneId !== undefined ? { milestone_id: p.milestoneId || null } : {}), ...(p.amountDzd !== undefined ? { amount_dzd: p.amountDzd } : {}), ...(p.paidAt !== undefined ? { paid_at: p.paidAt } : {}), ...(p.method !== undefined ? { method: p.method } : {}), ...(p.reference !== undefined ? { reference: p.reference || null } : {}), ...(p.proofUrl !== undefined ? { proof_url: p.proofUrl || null } : {}), ...(p.note !== undefined ? { note: p.note } : {}), ...(p.status !== undefined ? { status: p.status, ...(p.status === "VERIFIED" ? { verified_by: actorId(req), verified_at: new Date().toISOString() } : {}) } : {}), ...(p.editReason !== undefined ? { edit_reason: p.editReason || null } : {}), updated_at: new Date().toISOString() };
  const { data, error } = await supabase.from("project_payment_transactions").update(patch).eq("id", req.params.id).select("*").maybeSingle(); if (error || !data) return res.status(404).json({ error: "Payment transaction not found" }); await audit(req, "project_payment_transaction", data.id, "updated", patch); res.json({ data });
});

admin.put("/client-projects/:id/closeout", async (req: Request, res: Response) => {
  const parsed = projectCloseoutSchema.safeParse(req.body); if (!parsed.success) return res.status(400).json({ error: "Invalid closeout", details: parsed.error.flatten() }); const p = parsed.data;
  if (p.status === "CLOSED") {
    const [phaseResult, changeResult, projectResult] = await Promise.all([
      supabase.from("project_phases").select("status").eq("project_id", req.params.id),
      supabase.from("project_change_requests").select("status").eq("project_id", req.params.id),
      supabase.from("client_projects").select("agreed_price,warranty_days").eq("id", req.params.id).maybeSingle(),
    ]);
    if (phaseResult.error || changeResult.error || projectResult.error || !projectResult.data) return res.status(500).json({ error: "Could not validate project closeout" });
    if ((phaseResult.data || []).some((phase) => !["APPROVED", "COMPLETED"].includes(String(phase.status)))) return res.status(409).json({ error: "Every phase must be approved or completed before closeout" });
    if ((changeResult.data || []).some((change) => !["COMPLETED", "REJECTED", "CANCELLED"].includes(String(change.status)))) return res.status(409).json({ error: "Resolve all open change requests before closeout" });
    if (!p.finalApprovalAt || !p.finalApprovalEvidence?.trim()) return res.status(400).json({ error: "Final client approval date and evidence are required" });
    if (!p.finalPaymentVerifiedAt) return res.status(400).json({ error: "Verify the final payment before closeout" });
    if (p.warrantyConfirmed !== true) return res.status(400).json({ error: "Confirm the project-specific warranty before closeout" });
  }
  const patch = { ...(p.status !== undefined ? { status: p.status } : {}), ...(p.finalApprovalAt !== undefined ? { final_approval_at: p.finalApprovalAt || null } : {}), ...(p.finalApprovalEvidence !== undefined ? { final_approval_evidence: p.finalApprovalEvidence || null } : {}), ...(p.finalPaymentVerifiedAt !== undefined ? { final_payment_verified_at: p.finalPaymentVerifiedAt || null } : {}), ...(p.handoverNotes !== undefined ? { handover_notes: p.handoverNotes } : {}), ...(p.finalMeetingId !== undefined ? { final_meeting_id: p.finalMeetingId || null } : {}), ...(p.warrantyConfirmed !== undefined ? { warranty_confirmed: p.warrantyConfirmed } : {}), ...(p.caseStudyPermission !== undefined ? { case_study_permission: p.caseStudyPermission } : {}), ...(p.openChangeRequestsResolved !== undefined ? { open_change_requests_resolved: p.openChangeRequestsResolved } : {}), ...(p.finalReportUrl !== undefined ? { final_report_url: p.finalReportUrl || null } : {}), ...(p.status === "CLOSED" ? { closed_by: actorId(req), closed_at: new Date().toISOString() } : {}), updated_at: new Date().toISOString() };
  const { data, error } = await supabase.from("project_closeouts").upsert({ project_id: req.params.id, ...patch }, { onConflict: "project_id" }).select("*").single(); if (error || !data) return res.status(500).json({ error: error?.message || "Failed to update closeout" });
  if (p.status === "CLOSED") await supabase.from("client_projects").update({ status: "CLOSED", closed_at: new Date().toISOString(), warranty_started_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", req.params.id);
  await audit(req, "project_closeout", data.id, "updated", patch); res.json({ data });
});

admin.post("/client-projects/:id/support-requests", async (req: Request, res: Response) => {
  const parsed = projectSupportSchema.safeParse(req.body); if (!parsed.success) return res.status(400).json({ error: "Invalid support request", details: parsed.error.flatten() }); const p = parsed.data;
  const { data, error } = await supabase.from("project_support_requests").insert({ project_id: req.params.id, title: p.title, description: p.description, status: p.status, warranty_eligible: p.warrantyEligible ?? null, warranty_reason: p.warrantyReason, response_target_at: p.responseTargetAt || null, resolution_target_at: p.resolutionTargetAt || null, resolved_at: p.resolvedAt || null, notes: p.notes, created_by: actorId(req) }).select("*").single(); if (error || !data) return res.status(500).json({ error: error?.message || "Failed to create support request" }); await audit(req, "project_support_request", data.id, "created", data); res.status(201).json({ data });
});

admin.patch("/project-support-requests/:id", async (req: Request, res: Response) => {
  const parsed = projectSupportSchema.partial().safeParse(req.body); if (!parsed.success) return res.status(400).json({ error: "Invalid support request", details: parsed.error.flatten() }); const p = parsed.data;
  const patch = { ...(p.title !== undefined ? { title: p.title } : {}), ...(p.description !== undefined ? { description: p.description } : {}), ...(p.status !== undefined ? { status: p.status } : {}), ...(p.warrantyEligible !== undefined ? { warranty_eligible: p.warrantyEligible } : {}), ...(p.warrantyReason !== undefined ? { warranty_reason: p.warrantyReason } : {}), ...(p.responseTargetAt !== undefined ? { response_target_at: p.responseTargetAt || null } : {}), ...(p.resolutionTargetAt !== undefined ? { resolution_target_at: p.resolutionTargetAt || null } : {}), ...(p.resolvedAt !== undefined ? { resolved_at: p.resolvedAt || null } : {}), ...(p.notes !== undefined ? { notes: p.notes } : {}), updated_at: new Date().toISOString() };
  const { data, error } = await supabase.from("project_support_requests").update(patch).eq("id", req.params.id).select("*").maybeSingle(); if (error || !data) return res.status(404).json({ error: "Support request not found" }); await audit(req, "project_support_request", data.id, "updated", patch); res.json({ data });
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

async function freelancerAccountLinkError(accountUserId: string | null | undefined, freelancerId?: string) {
  if (!accountUserId) return null;
  const [account, linkedProfile] = await Promise.all([
    supabase.from("admin_users").select("id,role").eq("id", accountUserId).maybeSingle(),
    supabase.from("freelancers").select("id").eq("account_user_id", accountUserId).maybeSingle(),
  ]);
  if (account.error || linkedProfile.error) return { status: 503, error: "Account link could not be checked" };
  if (!account.data || account.data.role !== "FREELANCER") return { status: 400, error: "Choose a freelancer login account" };
  if (linkedProfile.data && linkedProfile.data.id !== freelancerId) return { status: 409, error: "This login account is already linked to another freelancer" };
  return null;
}

admin.get("/freelancers", async (req: Request, res: Response) => {
  const compact = req.query.compact === "1";
  const query = compact
    ? supabase.from("freelancers").select("id,name,email").order("name")
    : supabase.from("freelancers").select("*, assignments:project_freelancers(project:client_projects(id,name,status,progress_percent))").order("name");
  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data: data || [] });
});

admin.post("/freelancers", async (req: Request, res: Response) => {
  const parsed = freelancerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid freelancer", details: parsed.error.flatten() });
  const p = parsed.data;
  const linkError = await freelancerAccountLinkError(p.accountUserId);
  if (linkError) return res.status(linkError.status).json({ error: linkError.error });
  const { data, error } = await supabase.from("freelancers").insert({ documents:p.documents || [], account_user_id: p.accountUserId || null, name: p.name, email: p.email || null, phone: p.phone || null, country: p.country || null, skills: p.skills, status: p.status, notes: p.notes || null, messaging_url: p.messagingUrl || null }).select("*").single();
  if (error) return res.status(error.code === "23505" ? 409 : 500).json({ error: error.code === "23505" ? "This login account is already linked to another freelancer" : "Could not create freelancer" });
  await audit(req, "freelancer", data.id, "created", data);
  res.status(201).json({ data });
});

admin.patch("/freelancers/:id", async (req: Request, res: Response) => {
  const parsed = freelancerSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid freelancer", details: parsed.error.flatten() });
  const p = parsed.data;
  if (p.accountUserId !== undefined) {
    const linkError = await freelancerAccountLinkError(p.accountUserId, String(req.params.id));
    if (linkError) return res.status(linkError.status).json({ error: linkError.error });
  }
  const patch = {
    ...(p.accountUserId !== undefined ? { account_user_id: p.accountUserId } : {}),
    ...(p.name !== undefined ? { name: p.name } : {}), ...(p.email !== undefined ? { email: p.email } : {}), ...(p.phone !== undefined ? { phone: p.phone } : {}),
    ...(p.country !== undefined ? { country: p.country } : {}), ...(p.skills !== undefined ? { skills: p.skills } : {}), ...(p.status !== undefined ? { status: p.status } : {}),
    ...(p.notes !== undefined ? { notes: p.notes } : {}), ...(p.documents !== undefined ? { documents:p.documents } : {}), ...(p.messagingUrl !== undefined ? { messaging_url: p.messagingUrl } : {}), updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase.from("freelancers").update(patch).eq("id", req.params.id).select("*").single();
  if (error?.code === "23505") return res.status(409).json({ error: "This login account is already linked to another freelancer" });
  if (error) return res.status(500).json({ error: "Could not update freelancer" });
  if (!data) return res.status(404).json({ error: "Freelancer not found" });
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

admin.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) return next(error);
  console.error("[operations] request failed", error);
  return res.status(503).json({ error: "The operation could not be completed safely" });
});

export { admin as operationsAdminRouter, ingest as leadIngestRouter };
