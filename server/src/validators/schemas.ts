import { z } from "zod";

const locales = ["en", "fr", "ar"] as const;

export const localeQuery = z.object({
  locale: z.enum(locales).default("en"),
});

export const paginationQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const contactSchema = z.object({
  build: z.enum(["Website", "Web App", "Mobile App", "Desktop App", "Custom Software", "Marketing", "Branding", "Other"]),
  objective: z.string().min(10).max(600),
  needs: z.array(z.enum(["Discovery & planning", "UI / UX design", "Development", "Product strategy", "Digital marketing", "Brand & identity", "Automation", "Ongoing support"])).min(1),
  budget: z.enum(["Under 1k", "1k – 5k", "5k – 15k", "15k – 50k", "50k+", "Not sure"]),
  timeline: z.enum(["ASAP", "1–3 months", "3–6 months", "6+ months", "Not sure"]),
  contact: z.object({
    name: z.string().min(1).max(120),
    company: z.string().max(120).optional().default(""),
    email: z.string().email().max(254),
    phone: z.string().max(40).optional().default(""),
    country: z.string().max(80).optional().default(""),
    message: z.string().max(2000).optional().default(""),
  }),
  website: z.string().max(0).optional().default(""),
  source: z.string().max(80).optional().default("website"),
  campaignId: z.string().optional().nullable(),
  utmSource: z.string().max(120).optional(),
  utmMedium: z.string().max(120).optional(),
  utmCampaign: z.string().max(120).optional(),
  utmContent: z.string().max(120).optional(),
  utmTerm: z.string().max(120).optional(),
});

export const galleryImageSchema = z.object({
  url: z.string().url().or(z.literal("")),
  alt: z.string().optional().default(""),
  caption: z.string().optional().default(""),
});

export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  category: z.string(),
  short: z.string().max(300),
  summary: z.string(),
  problem: z.string(),
  solution: z.string(),
  approach: z.string(),
  architecture: z.string().optional().default(""),
  design: z.string(),
  product: z.string(),
  outcome: z.string(),
  gallery: z.array(galleryImageSchema).optional().default([]),
  accentA: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  accentB: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  span: z.string(),
  client: z.string().optional(),
  status: z.enum(["DRAFT", "IN_PROGRESS", "PUBLISHED"]),
  featured: z.boolean(),
  order: z.number().int(),
  translations: z.record(z.object({
    title: z.string(),
    category: z.string(),
    short: z.string(),
    summary: z.string(),
    problem: z.string(),
    solution: z.string(),
    approach: z.string(),
    architecture: z.string().optional().default(""),
    design: z.string(),
    product: z.string(),
    outcome: z.string(),
  })),
  technologies: z.array(z.string()),
});

export const servicePackSchema = z.object({
  name: z.string().min(1).max(120),
  price: z.number().min(0).nullable().optional(),
  priceLabel: z.string().max(80).optional().default(""),
  currency: z.string().max(8).optional().default("$"),
  period: z.string().max(40).optional().default("one-off"),
  featured: z.boolean(),
  order: z.number().int(),
  translations: z.record(z.object({
    name: z.string(),
    description: z.string(),
    deliverables: z.array(z.string()),
  })),
});

export const articleSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  category: z.enum(["TECHNOLOGY", "SOFTWARE", "BUSINESS", "DESIGN", "MARKETING", "DIGITAL_TRANSFORMATION"]),
  readTime: z.string(),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  translations: z.record(z.object({
    title: z.string(),
    summary: z.string().max(500),
    body: z.array(z.string()),
    keywords: z.array(z.string()),
  })),
});

export const contactStatusSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "IN_DISCUSSION", "CLOSED"]),
});

export const contactNotesSchema = z.object({
  notes: z.string(),
});

export const leadCreateSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email().max(254).optional().or(z.literal("")),
  company: z.string().max(120).optional().default(""),
  phone: z.string().max(40).optional().default(""),
  country: z.string().max(80).optional().default(""),
  leadType: z.enum(["CLIENT", "PARTNER", "OTHER"]).default("CLIENT"),
  leadStage: z.enum(["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "WON", "LOST", "CLOSED"]).default("NEW"),
  source: z.string().min(1).max(80).default("manual"),
  campaignId: z.string().optional().nullable(),
  objective: z.string().max(600).optional().default(""),
  notes: z.string().max(5000).optional().default(""),
  receivedAt: z.string().datetime().optional(),
  nextFollowUpAt: z.string().datetime().optional().nullable(),
});

export const leadUpdateSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  email: z.string().email().max(254).optional().or(z.literal("")),
  company: z.string().max(120).optional(),
  phone: z.string().max(40).optional(),
  country: z.string().max(80).optional(),
  leadType: z.enum(["CLIENT", "PARTNER", "OTHER"]).optional(),
  leadStage: z.enum(["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "WON", "LOST", "CLOSED"]).optional(),
  ownerId: z.string().optional().nullable(),
  campaignId: z.string().optional().nullable(),
  source: z.string().min(1).max(80).optional(),
  objective: z.string().max(600).optional(),
  notes: z.string().max(5000).optional(),
  nextFollowUpAt: z.string().datetime().optional().nullable(),
  receivedAt: z.string().datetime().optional(),
  lostReason: z.string().max(500).optional().nullable(),
  clientId: z.string().optional().nullable(),
});

export const campaignSchema = z.object({
  name: z.string().min(1).max(160),
  objective: z.string().max(1000).optional().default(""),
  channel: z.string().max(80).optional().default("other"),
  status: z.string().max(40).optional().default("PLANNED"),
  budget: z.number().min(0).nullable().optional(),
  currency: z.literal("DZD").default("DZD"),
  startsAt: z.string().optional().nullable(),
  endsAt: z.string().optional().nullable(),
  notes: z.string().max(5000).optional().default(""),
});

export const campaignContentSchema = z.object({
  title: z.string().min(1).max(160),
  contentType: z.enum(["POST", "CAROUSEL", "REEL", "VIDEO", "STORY", "TEXT"]).default("POST"),
  platforms: z.array(z.enum(["FACEBOOK", "INSTAGRAM", "TIKTOK"])).default([]),
  status: z.enum(["IDEA", "DRAFT", "IN_REVIEW", "APPROVED", "PLANNED", "PUBLISHED"]).default("IDEA"),
  caption: z.string().max(10000).optional().default(""),
  hashtags: z.string().max(3000).optional().default(""),
  callToAction: z.string().max(500).optional().default(""),
  linkUrl: z.string().url().max(1000).optional().or(z.literal("")).nullable(),
  script: z.string().max(20000).optional().default(""),
  productionNotes: z.string().max(10000).optional().default(""),
  assetUrl: z.string().url().max(2000).optional().or(z.literal("")).nullable(),
  assetName: z.string().max(300).optional().default(""),
  assetMime: z.string().max(160).optional().default(""),
  ownerId: z.string().optional().nullable(),
  plannedAt: z.string().datetime().optional().nullable(),
  publishedUrl: z.string().url().max(2000).optional().or(z.literal("")).nullable(),
  reviewNotes: z.string().max(5000).optional().default(""),
  tags: z.array(z.string().max(80)).default([]),
});

export const clientSchema = z.object({
  name: z.string().min(1).max(160),
  company: z.string().max(160).optional().default(""),
  email: z.string().email().max(254).optional().or(z.literal("")),
  phone: z.string().max(40).optional().default(""),
  country: z.string().max(80).optional().default(""),
  notes: z.string().max(5000).optional().default(""),
});

export const clientProjectSchema = z.object({
  name: z.string().min(1).max(160),
  clientId: z.string().optional().nullable(),
  leadId: z.string().optional().nullable(),
  portfolioProjectId: z.string().optional().nullable(),
  status: z.enum(["PLANNING", "IN_PROGRESS", "BLOCKED", "DELIVERED", "CANCELLED"]).default("PLANNING"),
  progressPercent: z.number().min(0).max(100).default(0),
  agreedPrice: z.number().min(0).default(0),
  currency: z.literal("DZD").default("DZD"),
  startsAt: z.string().optional().nullable(),
  dueAt: z.string().optional().nullable(),
  description: z.string().max(10000).optional().default(""),
  notes: z.string().max(5000).optional().default(""),
});

export const projectDocumentSchema = z.object({
  name: z.string().min(1).max(200),
  documentType: z.enum(["PROPOSAL", "CONTRACT", "BRIEF", "INVOICE", "OTHER"]).default("OTHER"),
  url: z.string().url(),
  mimeType: z.string().max(120).optional().nullable(),
  notes: z.string().max(1000).optional().default(""),
});

export const freelancerSchema = z.object({
  documents: z.array(z.string().url().regex(/^https:\/\//i).max(2000)).max(20).optional(),
  name: z.string().min(1).max(160),
  email: z.string().email().max(254).optional().or(z.literal("")),
  phone: z.string().max(40).optional().default(""),
  country: z.string().max(80).optional().default(""),
  skills: z.array(z.string().max(80)).default([]),
  status: z.string().max(40).default("ACTIVE"),
  notes: z.string().max(5000).optional().default(""),
  messagingUrl: z.string().url().optional().or(z.literal("")),
});

export const transactionSchema = z.object({
  direction: z.enum(["INCOME", "EXPENSE", "REFUND"]),
  status: z.enum(["PLANNED", "PENDING", "SETTLED", "VOIDED"]).default("SETTLED"),
  category: z.string().min(1).max(80),
  description: z.string().max(500).optional().default(""),
  amount: z.number().positive(),
  currency: z.literal("DZD").default("DZD"),
  occurredOn: z.string().optional(),
  projectId: z.string().optional().nullable(),
  campaignId: z.string().optional().nullable(),
  freelancerId: z.string().optional().nullable(),
  externalReference: z.string().max(160).optional().nullable(),
  reversesTransactionId: z.string().optional().nullable(),
});

export const payoutScheduleSchema = z.object({
  label: z.string().min(1).max(120),
  percentOfPayout: z.number().min(0).max(100),
  dueAt: z.string().optional().nullable(),
  status: z.enum(["PLANNED", "DUE", "PAID", "VOIDED"]).default("PLANNED"),
  notes: z.string().max(1000).optional().default(""),
});

export const leadIngestSchema = z.object({
  provider: z.string().min(1).max(80),
  eventId: z.string().min(1).max(240),
  lead: z.object({
    name: z.string().min(1).max(120),
    email: z.string().email().max(254).optional().or(z.literal("")),
    company: z.string().max(120).optional().default(""),
    phone: z.string().max(40).optional().default(""),
    country: z.string().max(80).optional().default(""),
    objective: z.string().max(600).optional().default(""),
    leadType: z.enum(["CLIENT", "PARTNER", "OTHER"]).default("CLIENT"),
    source: z.string().max(80).optional(),
    campaignId: z.string().optional().nullable(),
    utmSource: z.string().max(120).optional(),
    utmMedium: z.string().max(120).optional(),
    utmCampaign: z.string().max(120).optional(),
    utmContent: z.string().max(120).optional(),
    utmTerm: z.string().max(120).optional(),
    notes: z.string().max(5000).optional().default(""),
  }),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const adminUserCreateSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email().max(254),
  password: z.string().min(8).max(200),
  role: z.enum(["FOUNDER", "ADMIN", "EDITOR", "FREELANCER"]).default("EDITOR"),
});

export const adminUserUpdateSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  email: z.string().email().max(254).optional(),
  role: z.enum(["FOUNDER", "ADMIN", "EDITOR", "FREELANCER"]).optional(),
  password: z.string().min(8).max(200).optional(),
});
