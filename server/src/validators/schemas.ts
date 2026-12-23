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
  slug: z.string().trim().min(1, "Slug is required").regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only"),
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
  slug: z.string().trim().min(1, "Slug is required").regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only"),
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
  status: z.enum(["PLANNING", "AWAITING_DEPOSIT", "IN_PROGRESS", "ACTIVE", "ON_HOLD", "REVIEW", "BLOCKED", "DELIVERED", "CLOSED", "ARCHIVED", "CANCELLED"]).default("PLANNING"),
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
  accountUserId: z.string().uuid().nullable().optional(),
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
  role: z.enum(["ADMIN", "EDITOR", "FREELANCER"]).default("EDITOR"),
});

export const adminUserUpdateSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  email: z.string().email().max(254).optional(),
  role: z.enum(["ADMIN", "EDITOR", "FREELANCER"]).optional(),
  password: z.string().min(8).max(200).optional(),
});

export const proposalTranslationSchema = z.object({
  coverTitle: z.string().max(240).optional().default(""),
  executiveSummary: z.string().max(12000).optional().default(""),
  aboutQodily: z.string().max(12000).optional().default(""),
  projectVision: z.string().max(12000).optional().default(""),
  objectives: z.array(z.unknown()).max(100).optional().default([]),
  scope: z.record(z.unknown()).optional().default({}),
  functionalRequirements: z.array(z.unknown()).max(200).optional().default([]),
  nonFunctionalRequirements: z.array(z.unknown()).max(100).optional().default([]),
  technologyArchitecture: z.record(z.unknown()).optional().default({}),
  clientResponsibilities: z.array(z.unknown()).max(100).optional().default([]),
  assumptions: z.array(z.unknown()).max(100).optional().default([]),
  supportTerms: z.string().max(12000).optional().default(""),
  closingTerms: z.string().max(12000).optional().default(""),
});

export const proposalSchema = z.object({
  title: z.string().min(1).max(240),
  projectName: z.string().min(1).max(240),
  clientId: z.string().optional().nullable(),
  leadId: z.string().optional().nullable(),
  primaryLanguage: z.enum(["en", "fr", "ar"]).default("en"),
  validUntil: z.string().optional().nullable(),
  totalAmount: z.number().min(0).default(0),
  discountType: z.enum(["PERCENT", "FIXED"]).optional().nullable(),
  discountValue: z.number().min(0).optional().nullable(),
  warrantyDays: z.number().int().min(1).max(3650).default(30),
  summary: z.string().max(12000).optional().default(""),
  translations: z.record(z.enum(["en", "fr", "ar"]), proposalTranslationSchema).optional().default({}),
  phases: z.array(z.object({ phaseNumber: z.number().int().min(1), name: z.string().min(1).max(200), objective: z.string().max(5000).optional().default(""), description: z.string().max(10000).optional().default(""), deliverables: z.array(z.unknown()).max(100).optional().default([]), acceptanceCriteria: z.array(z.unknown()).max(100).optional().default([]), clientInputs: z.array(z.unknown()).max(100).optional().default([]), dependencies: z.array(z.unknown()).max(100).optional().default([]), priceDzd: z.number().min(0).default(0), startsOn: z.string().optional().nullable(), dueOn: z.string().optional().nullable() })).max(100).optional().default([]),
  milestones: z.array(z.object({ phaseNumber: z.number().int().min(1).optional().nullable(), name: z.string().min(1).max(200), amountDzd: z.number().min(0).default(0), percent: z.number().min(0).max(100).optional().nullable(), targetDate: z.string().optional().nullable(), triggerCondition: z.string().max(5000).optional().default(""), notes: z.string().max(5000).optional().default("") })).max(100).optional().default([]),
});

export const proposalStatusSchema = z.object({
  status: z.enum(["DRAFT", "SENT", "CLIENT_REVIEW", "REVISION_REQUESTED", "ACCEPTED", "ARCHIVED"]),
  acceptanceLanguage: z.enum(["en", "fr", "ar"]).optional(),
  acceptanceEvidence: z.string().max(5000).optional(),
});

export const proposalRevisionSchema = z.object({
  changeSummary: z.string().min(1).max(10000),
  totalAmount: z.number().min(0).optional(),
  warrantyDays: z.number().int().min(1).max(3650).optional(),
  translations: z.record(z.enum(["en", "fr", "ar"]), proposalTranslationSchema).optional().default({}),
});

export const projectPhaseSchema = z.object({
  phaseNumber: z.number().int().min(1),
  name: z.string().min(1).max(160),
  objective: z.string().max(5000).optional().default(""),
  description: z.string().max(10000).optional().default(""),
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "INTERNAL_REVIEW", "CLIENT_REVIEW", "REVISION_REQUESTED", "APPROVED", "COMPLETED", "BLOCKED", "ON_HOLD", "CANCELLED"]).default("NOT_STARTED"),
  progressPercent: z.number().min(0).max(100).default(0),
  priceDzd: z.number().min(0).default(0),
  startsAt: z.string().optional().nullable(),
  dueAt: z.string().optional().nullable(),
  notes: z.string().max(5000).optional().default(""),
});

export const projectDeliverableSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(10000).optional().default(""),
  outputFormat: z.string().max(120).optional().default(""),
  acceptanceCriteria: z.array(z.unknown()).max(100).optional().default([]),
  clientInputs: z.array(z.unknown()).max(100).optional().default([]),
  required: z.boolean().default(true),
});

export const projectTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(10000).optional().default(""),
  taskType: z.string().max(80).optional().default("GENERAL"),
  priority: z.enum(["MUST_HAVE", "SHOULD_HAVE", "NICE_TO_HAVE"]).default("SHOULD_HAVE"),
  status: z.enum(["BACKLOG", "AVAILABLE", "ASSIGNED", "IN_PROGRESS", "INTERNAL_REVIEW", "CHANGES_REQUESTED", "DONE", "BLOCKED", "ON_HOLD", "CANCELLED"]).default("BACKLOG"),
  deliverableId: z.string().optional().nullable(),
  assigneeId: z.string().optional().nullable(),
  targetAt: z.string().optional().nullable(),
  weight: z.number().positive().default(1),
  dependencies: z.array(z.unknown()).max(100).optional().default([]),
  acceptanceCriteria: z.array(z.unknown()).max(100).optional().default([]),
  blockerReason: z.string().max(2000).optional().nullable(),
  completionSummary: z.string().max(5000).optional().nullable(),
});

export const deliverableApprovalSchema = z.object({
  decision: z.enum(["INTERNAL_APPROVED", "INTERNAL_CHANGES", "CLIENT_ACCEPTED", "CLIENT_CHANGES"]),
  versionId: z.string().optional().nullable(),
  actorName: z.string().max(160).optional().default(""),
  channel: z.string().max(80).optional().default("dashboard"),
  notes: z.string().max(10000).optional().default(""),
  evidence: z.string().max(5000).optional().nullable(),
});

export const projectChangeRequestSchema = z.object({
  phaseId: z.string().optional().nullable(), title: z.string().min(1).max(200), description: z.string().max(12000).optional().default(""),
  kind: z.enum(["NORMAL", "MAJOR_ARCHITECTURE"]).default("NORMAL"), status: z.enum(["IMPACT_ASSESSMENT", "PROPOSED", "APPROVED", "REJECTED", "IMPLEMENTING", "COMPLETED", "CANCELLED"]).default("IMPACT_ASSESSMENT"),
  impactSummary: z.string().max(12000).optional().default(""), priceImpactDzd: z.number().min(0).default(0), timelineImpactDays: z.number().int().min(0).default(0), warrantyImpact: z.string().max(5000).optional().default(""), requestedBy: z.string().max(160).optional().default(""),
});

export const projectMeetingSchema = z.object({
  phaseId: z.string().optional().nullable(), taskId: z.string().optional().nullable(), meetingAt: z.string(), meetingType: z.enum(["ONLINE", "IN_PERSON"]), locationOrLink: z.string().max(500).optional().default(""), participants: z.array(z.unknown()).max(100).optional().default([]), agenda: z.string().max(5000).optional().default(""), notes: z.string().max(12000).optional().default(""), decisions: z.array(z.unknown()).max(100).optional().default([]), actionItems: z.array(z.unknown()).max(100).optional().default([]), followUpAt: z.string().optional().nullable(), attachments: z.array(z.unknown()).max(100).optional().default([]),
});

export const projectCommunicationSchema = z.object({
  phaseId: z.string().optional().nullable(), taskId: z.string().optional().nullable(), channel: z.enum(["EMAIL", "PHONE", "DASHBOARD", "WHATSAPP", "OTHER"]), communicatedAt: z.string(), sender: z.string().max(160).optional().default(""), recipients: z.array(z.unknown()).max(100).optional().default([]), summary: z.string().max(5000).optional().default(""), exactRequest: z.string().max(12000).optional().default(""), responseStatus: z.enum(["OPEN", "RESPONDED", "CLOSED"]).default("OPEN"), ownerId: z.string().optional().nullable(), followUpAt: z.string().optional().nullable(), attachments: z.array(z.unknown()).max(100).optional().default([]),
});

export const projectDecisionSchema = z.object({
  phaseId: z.string().optional().nullable(), title: z.string().min(1).max(200), context: z.string().max(10000).optional().default(""), options: z.array(z.unknown()).max(100).optional().default([]), decision: z.string().max(10000).optional().default(""), approver: z.string().max(160).optional().default(""), decidedAt: z.string().optional(), impact: z.string().max(5000).optional().default(""), evidence: z.string().max(5000).optional().nullable(),
});

export const projectDelaySchema = z.object({
  phaseId: z.string().optional().nullable(), reason: z.string().min(1).max(5000), ownerType: z.enum(["CLIENT", "QODILY", "THIRD_PARTY"]), days: z.number().int().min(0).default(0), originalTarget: z.string().optional().nullable(), revisedTarget: z.string().optional().nullable(), sourceType: z.string().max(80).optional().nullable(), sourceId: z.string().optional().nullable(),
});

export const projectPaymentMilestoneSchema = z.object({
  phaseId: z.string().optional().nullable(), name: z.string().min(1).max(200), amountDzd: z.number().min(0).default(0), targetDate: z.string().optional().nullable(), triggerCondition: z.string().max(5000).optional().default(""), status: z.enum(["SCHEDULED", "DUE", "PARTIALLY_PAID", "PAID", "OVERDUE", "WAIVED", "CANCELLED"]).default("SCHEDULED"), invoiceReference: z.string().max(160).optional().nullable(), notes: z.string().max(5000).optional().default(""),
});

export const projectPaymentTransactionSchema = z.object({
  milestoneId: z.string().optional().nullable(), amountDzd: z.number().positive(), paidAt: z.string(), method: z.enum(["CASH", "MOBILE", "BANK_TRANSFER", "OTHER"]), reference: z.string().max(160).optional().nullable(), proofUrl: z.string().max(1000).optional().nullable(), note: z.string().max(5000).optional().default(""), status: z.enum(["RECORDED", "VERIFIED", "REVERSED"]).default("RECORDED"), editReason: z.string().max(5000).optional().nullable(),
});

export const projectCloseoutSchema = z.object({
  status: z.enum(["FINAL_REVIEW", "AWAITING_CLIENT_APPROVAL", "AWAITING_FINAL_PAYMENT", "HANDOVER", "CLOSED", "ARCHIVED"]).optional(), finalApprovalAt: z.string().optional().nullable(), finalApprovalEvidence: z.string().max(5000).optional().nullable(), finalPaymentVerifiedAt: z.string().optional().nullable(), handoverNotes: z.string().max(12000).optional(), finalMeetingId: z.string().optional().nullable(), warrantyConfirmed: z.boolean().optional(), caseStudyPermission: z.boolean().optional(), openChangeRequestsResolved: z.boolean().optional(), finalReportUrl: z.string().max(1000).optional().nullable(),
});

export const projectSupportSchema = z.object({
  title: z.string().min(1).max(200), description: z.string().max(12000).optional().default(""), status: z.enum(["SUBMITTED", "TRIAGED", "ACCEPTED_UNDER_WARRANTY", "QUOTED_SEPARATELY", "IN_PROGRESS", "RESOLVED", "CLIENT_CONFIRMED"]).default("SUBMITTED"), warrantyEligible: z.boolean().optional().nullable(), warrantyReason: z.string().max(5000).optional().default(""), responseTargetAt: z.string().optional().nullable(), resolutionTargetAt: z.string().optional().nullable(), resolvedAt: z.string().optional().nullable(), notes: z.string().max(10000).optional().default(""),
});

export const projectDepositSchema = z.object({
  status: z.enum(["DUE", "RECORDED", "VERIFIED", "PAID", "WAIVED"]), amountDzd: z.number().min(0), paidAt: z.string().optional().nullable(), method: z.enum(["CASH", "MOBILE", "BANK_TRANSFER", "OTHER"]).optional(), note: z.string().max(5000).optional().default(""), reason: z.string().max(5000).optional().default(""),
});
