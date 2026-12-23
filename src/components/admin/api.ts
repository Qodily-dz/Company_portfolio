"use client";

import { useMemo, useSyncExternalStore } from "react";
import { emitAdminToast } from "./Toast";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "EDITOR" | "FREELANCER";
};

export type FreelancerOverview = {
  profile: { id: string; name: string; skills: string[]; status: string } | null;
  projects: Array<{ id: string; project: { id: string; name: string; status: string; progress_percent: number; due_at: string | null } | null }>;
  tasks: Array<{ id: string; title: string; status: string; priority: string; target_at: string | null; project_id: string; phase: { name: string } | null }>;
};

export type AdminSearchResult = {
  id: string;
  title: string;
  subtitle: string | null;
  kind: string;
  section: string;
};

export type ActivityRecord = {
  id: string;
  entity_type: string;
  entity_id: string;
  action: string;
  created_at: string;
  actor: { name: string } | null;
};

export type GalleryImage = {
  url: string;
  alt: string;
  caption: string;
};

export type ProjectTranslation = {
  title: string;
  category: string;
  short: string;
  summary: string;
  problem: string;
  solution: string;
  approach: string;
  architecture: string;
  design: string;
  product: string;
  outcome: string;
};

export type ProjectRecord = {
  id: string;
  slug: string;
  status: "DRAFT" | "IN_PROGRESS" | "PUBLISHED";
  featured: boolean;
  order: number;
  client: string;
  accentA: string;
  accentB: string;
  span: string;
  technologies: string[];
  gallery: GalleryImage[];
  translations: Record<string, Partial<ProjectTranslation>>;
};

export type ArticleRecord = {
  id: string;
  slug: string;
  category: string;
  date: string;
  readTime: string;
  status: "DRAFT" | "PUBLISHED";
  translations: Record<string, { title: string; summary: string; body: string[]; keywords: string[] }>;
};

export type ContactRecord = {
  id: string;
  build: string;
  objective: string;
  needs: string[];
  budget: string;
  timeline: string;
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  country: string | null;
  message: string | null;
  status: "NEW" | "CONTACTED" | "IN_DISCUSSION" | "CLOSED";
  notes: string | null;
  created_at: string;
};

export type ContactMessageRecord = {
  id: string;
  contact_request_id: string;
  sender_type: "CONTACT" | "ADMIN";
  channel: "EMAIL" | "NOTE";
  body: string;
  status: "SENT" | "FAILED";
  created_by: string | null;
  created_at: string;
};

export type PackRecord = {
  id: string;
  name: string;
  price: number | null;
  priceLabel: string;
  currency: string;
  period: string;
  featured: boolean;
  order: number;
  translations: Record<string, { name: string; description: string; deliverables: string[] }>;
};

export type MediaRecord = {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  created_at: string;
};

export type NavItemRecord = {
  id: string;
  label: string;
  href: string;
  location: string;
  visible: boolean;
  order: number;
};

export type AdminUserRecord = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "EDITOR" | "FREELANCER";
  created_at: string;
  updated_at: string;
};

export type LeadRecord = ContactRecord & {
  lead_type: "CLIENT" | "PARTNER" | "OTHER";
  lead_stage: "NEW" | "CONTACTED" | "QUALIFIED" | "PROPOSAL" | "WON" | "LOST" | "CLOSED";
  source: string;
  campaign_id: string | null;
  owner_id: string | null;
  next_follow_up_at: string | null;
  lost_reason: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
};

export type ClientRecord = {
  id: string;
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  country: string | null;
  notes: string | null;
};

export type ProjectDocumentRecord = {
  id: string;
  name: string;
  document_type: "PROPOSAL" | "CONTRACT" | "BRIEF" | "INVOICE" | "OTHER";
  url: string;
  storage_path?: string | null;
  mime_type: string | null;
  notes: string | null;
  created_at: string;
};

export type CampaignRecord = {
  id: string;
  name: string;
  objective: string;
  channel: string;
  status: string;
  budget: number | null;
  currency: string;
  starts_at: string | null;
  ends_at: string | null;
  notes: string | null;
  created_at: string;
};

export type CampaignContentRecord = {
  id: string;
  campaign_id: string;
  title: string;
  content_type: "POST" | "CAROUSEL" | "REEL" | "VIDEO" | "STORY" | "TEXT";
  platforms: string[];
  status: "IDEA" | "DRAFT" | "IN_REVIEW" | "APPROVED" | "PLANNED" | "PUBLISHED";
  caption: string;
  hashtags: string;
  call_to_action: string;
  link_url: string | null;
  script: string;
  production_notes: string;
  asset_url: string | null;
  asset_name: string | null;
  asset_mime: string | null;
  owner_id: string | null;
  owner?: { id: string; name: string; email: string } | null;
  planned_at: string | null;
  published_url: string | null;
  review_notes: string;
  tags: string[];
  created_at: string;
  updated_at: string;
};

export type ClientProjectRecord = {
  id: string;
  name: string;
  description: string;
  status: "PLANNING" | "AWAITING_DEPOSIT" | "IN_PROGRESS" | "ACTIVE" | "ON_HOLD" | "REVIEW" | "BLOCKED" | "DELIVERED" | "CLOSED" | "ARCHIVED" | "CANCELLED";
  progress_percent: number;
  agreed_price: number;
  currency: string;
  notes: string | null;
  starts_at: string | null;
  due_at: string | null;
  client: ClientRecord | null;
  lead: Pick<LeadRecord, "id" | "name" | "email" | "company" | "lead_stage"> | null;
  documents: ProjectDocumentRecord[];
  portfolio_project_id: string | null;
  assignments?: Array<{ id: string; pool_share_percent: number; freelancer: FreelancerRecord; payouts?: PayoutRecord[] }>;
};

export type ProposalTranslationRecord = {
  id?: string;
  locale: "en" | "fr" | "ar";
  cover_title: string;
  executive_summary: string;
  about_qodily: string;
  project_vision: string;
  objectives: unknown[];
  scope: Record<string, unknown>;
  functional_requirements: unknown[];
  non_functional_requirements: unknown[];
  technology_architecture: Record<string, unknown>;
  client_responsibilities: unknown[];
  assumptions: unknown[];
  support_terms: string;
  closing_terms: string;
};

export type ProposalVersionRecord = {
  id: string;
  version_number: number;
  status: "DRAFT" | "SENT" | "CLIENT_REVIEW" | "REVISION_REQUESTED" | "ACCEPTED" | "SUPERSEDED";
  total_amount: number;
  currency: string;
  discount_type: "PERCENT" | "FIXED" | null;
  discount_value: number | null;
  warranty_days: number;
  change_summary?: string;
  accepted_at: string | null;
  created_at: string;
  translations?: ProposalTranslationRecord[];
  phases?: Array<{ id: string; phase_number: number; name: string; objective: string; description: string; price_dzd: number; starts_on: string | null; due_on: string | null }>;
  milestones?: Array<{ id: string; name: string; amount_dzd: number; percent: number | null; target_date: string | null; status: string }>;
};

export type ProposalRecord = {
  id: string;
  title: string;
  project_name: string;
  client_id: string | null;
  lead_id: string | null;
  primary_language: "en" | "fr" | "ar";
  status: "DRAFT" | "SENT" | "CLIENT_REVIEW" | "REVISION_REQUESTED" | "ACCEPTED" | "ARCHIVED";
  valid_until: string | null;
  current_version_id: string | null;
  client: ClientRecord | null;
  lead: Pick<LeadRecord, "id" | "name" | "email" | "company" | "lead_stage"> | null;
  versions: ProposalVersionRecord[];
  current_version?: ProposalVersionRecord | null;
  created_at: string;
  updated_at: string;
};

export type ProjectTaskRecord = {
  id: string;
  project_id: string;
  phase_id: string;
  deliverable_id: string | null;
  title: string;
  description: string;
  task_type: string;
  priority: "MUST_HAVE" | "SHOULD_HAVE" | "NICE_TO_HAVE";
  status: "BACKLOG" | "AVAILABLE" | "ASSIGNED" | "IN_PROGRESS" | "INTERNAL_REVIEW" | "CHANGES_REQUESTED" | "DONE" | "BLOCKED" | "ON_HOLD" | "CANCELLED";
  assignee_id: string | null;
  assignee?: { id: string; name: string; email: string | null } | null;
  target_at: string | null;
  weight: number;
  blocker_reason: string | null;
  completion_summary: string | null;
};

export type ProjectDeliverableRecord = {
  id: string;
  phase_id: string;
  title: string;
  description: string;
  output_format: string;
  acceptance_criteria: unknown[];
  required: boolean;
  status: "DRAFT" | "INTERNAL_REVIEW" | "READY_FOR_CLIENT" | "CLIENT_REVIEW" | "CHANGES_REQUESTED" | "RESUBMITTED" | "ACCEPTED";
  current_version: number;
  client_notes: string;
  accepted_at: string | null;
};

export type ProjectPhaseRecord = {
  id: string;
  project_id: string;
  phase_number: number;
  name: string;
  objective: string;
  description: string;
  status: "NOT_STARTED" | "IN_PROGRESS" | "INTERNAL_REVIEW" | "CLIENT_REVIEW" | "REVISION_REQUESTED" | "APPROVED" | "COMPLETED" | "BLOCKED" | "ON_HOLD" | "CANCELLED";
  progress_percent: number;
  price_dzd: number;
  starts_at: string | null;
  due_at: string | null;
  task_count?: number;
  deliverable_count?: number;
  deliverables?: ProjectDeliverableRecord[];
  tasks?: ProjectTaskRecord[];
};

export type ProjectExecutionRecord = {
  project: Pick<ClientProjectRecord, "id" | "name" | "status" | "progress_percent">;
  phases: ProjectPhaseRecord[];
};

export type ProjectWorkspaceRecord = Omit<ProjectExecutionRecord, "project"> & {
  project: ProjectExecutionRecord["project"] | null;
  changeRequests: Array<{ id: string; title: string; description: string; kind: string; status: string; price_impact_dzd: number; timeline_impact_days: number; requested_by: string; updated_at: string }>;
  meetings: Array<{ id: string; meeting_at: string; meeting_type: string; location_or_link: string; notes: string; agenda: string }>;
  communications: Array<{ id: string; communicated_at: string; channel: string; sender: string; summary: string; exact_request: string; response_status: string }>;
  decisions: Array<{ id: string; title: string; decision: string; approver: string; decided_at: string; impact: string }>;
  delays: Array<{ id: string; reason: string; owner_type: string; days: number; original_target: string | null; revised_target: string | null; created_at: string }>;
  milestones: Array<{ id: string; name: string; amount_dzd: number; target_date: string | null; status: string; trigger_condition: string }>;
  transactions: Array<{ id: string; amount_dzd: number; paid_at: string; method: string; status: string; note: string }>;
  closeout: { id: string; status: string; warranty_confirmed: boolean; case_study_permission: boolean; open_change_requests_resolved: boolean; closed_at: string | null } | null;
  supportRequests: Array<{ id: string; title: string; description: string; status: string; warranty_eligible: boolean | null; submitted_at: string }>;
};

export type FreelancerRecord = {
  assignments?: {project:{id:string;name:string;status:string;progress_percent:number}}[];
  documents?: string[];
  account_user_id: string | null;
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  country: string | null;
  skills: string[];
  status: string;
  notes: string | null;
  messaging_url: string | null;
};

export type PayoutRecord = {
  freelancer?:{id:string;name:string}|null;
  amount_dzd?:number|null;
  id: string;
  label: string;
  percent_of_payout: number;
  status: "PLANNED" | "DUE" | "PAID" | "VOIDED";
  due_at: string | null;
  assignment?: { project?: ClientProjectRecord; freelancer?: FreelancerRecord };
};

export type TransactionRecord = {
  id: string;
  direction: "INCOME" | "EXPENSE" | "REFUND";
  status: "PLANNED" | "PENDING" | "SETTLED" | "VOIDED";
  category: string;
  description: string;
  amount: number;
  currency: string;
  occurred_on: string;
  project_id: string | null;
  campaign_id: string | null;
  freelancer_id: string | null;
  external_reference?: string | null;
  reverses_transaction_id?: string | null;
};

export type DashboardData = {
  stats: {
    totalProjects: number;
    totalArticles: number;
    totalContacts: number;
    newContacts: number;
    collectedIncome: number;
    settledExpenses: number;
    outstandingClientBalances: number;
    upcomingPayouts: number;
    followUpsDue: number;
    blockedProjects: number;
  };
  recentContacts: Pick<ContactRecord, "id" | "name" | "email" | "build" | "status" | "created_at">[];
  recentProjects: { id: string; name: string; status: string; featured: boolean; updated: string }[];
  analytics: {
    contactsTrend: { label: string; value: number }[];
    incomeTrend: { label: string; value: number }[];
    projectStatus: { label: string; value: number }[];
  };
};

const RAILWAY_PREVIEW_API = "https://api-production-3b094457.up.railway.app";
export const API_URL = process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" && window.location.hostname.endsWith(".up.railway.app")
    ? RAILWAY_PREVIEW_API
    : "http://localhost:4000");

const TOKEN_KEY = "qodily-admin:token";
const USER_KEY = "qodily-admin:user";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AdminUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AdminUser) : null;
  } catch {
    return null;
  }
}

export function storeSession(token: string | null, user: AdminUser | null) {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
  if (user) window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  else window.localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event("qodily:auth-change"));
  evictAll();
}

function subscribeAuth(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("qodily:auth-change", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("qodily:auth-change", onStoreChange);
  };
}

function getAuthSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(USER_KEY);
}

function getAuthServerSnapshot(): string | null {
  return null;
}

export function useAdminUser(): AdminUser | null {
  const raw = useSyncExternalStore(subscribeAuth, getAuthSnapshot, getAuthServerSnapshot);
  return useMemo(() => {
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AdminUser;
    } catch {
      return null;
    }
  }, [raw]);
}

export class ApiError extends Error {}

// ── Request cache & dedupe ──────────────────────────────
// Identical GETs share one in-flight promise and reuse the result
// for a short TTL, so switching sections / StrictMode double-effects
// don't hammer the API. Mutations evict their collection's cache.
const GET_TTL = 15_000;
const cache = new Map<string, { ts: number; promise: Promise<unknown> }>();

function evictAll() {
  cache.clear();
}

function evictPrefix(path: string) {
  // `/api/admin/projects/abc/featured` → `/api/admin/projects`
  const prefix = path.split("?")[0].split("/").slice(0, 4).join("/");
  for (const key of cache.keys()) {
    if (key.includes(prefix)) cache.delete(key);
  }
}

function doFetch<T>(path: string, options: { method?: string; body?: unknown; signal?: AbortSignal }): Promise<T> {
  const token = getStoredToken();
  return fetch(`${API_URL}${path}`, {
    method: options.method || "GET",
    signal: options.signal,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  }).then(async (res) => {
    const payload = await res.json().catch(() => null);
    if (!res.ok) {
      const msg =
        typeof payload?.error === "string"
          ? payload.error
          : payload?.error
          ? JSON.stringify(payload.error)
          : `Request failed (${res.status})`;
      if (res.status === 401) {
        storeSession(null, null);
        evictAll();
      }
      emitAdminToast({ kind: "error", message: msg });
      throw new ApiError(msg);
    }
    return payload as T;
  }).catch((error) => {
    if (error?.name === "AbortError") throw error;
    if (error instanceof ApiError) throw error;
    emitAdminToast({ kind: "connection", message: "The dashboard could not reach the API." });
    throw error;
  });
}

/**
 * The network request is shared by the GET cache, but cancellation belongs to
 * the component that asked for it. Keeping the caller's AbortSignal off the
 * shared fetch prevents one unmounted tab from aborting every other consumer.
 */
function withAbort<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) return Promise.reject(Object.assign(new Error("Request aborted"), { name: "AbortError" }));
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(Object.assign(new Error("Request aborted"), { name: "AbortError" }));
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(
      (value) => { signal.removeEventListener("abort", onAbort); resolve(value); },
      (error) => { signal.removeEventListener("abort", onAbort); reject(error); },
    );
  });
}

async function request<T>(
  path: string,
  options: { method?: string; body?: unknown; signal?: AbortSignal } = {}
): Promise<T> {
  const method = options.method || "GET";

  if (method === "GET") {
    const key = `GET:${path}`;
    const hit = cache.get(key);
    if (hit && hit.ts + GET_TTL > Date.now()) {
      return withAbort(hit.promise as Promise<T>, options.signal);
    }
    // Never attach a component-owned signal to a shared cached request.
    const pending = doFetch<T>(path, { ...options, signal: undefined });
    cache.set(key, { ts: Date.now(), promise: pending });
    pending.then(
      () => {
        const entry = cache.get(key);
        if (entry?.promise === pending) entry.ts = Date.now();
      },
      () => {
        // An older failed request must not evict a newer retry.
        if (cache.get(key)?.promise === pending) cache.delete(key);
      },
    );
    return withAbort(pending, options.signal);
  }

  const result = await doFetch<T>(path, options);
  evictPrefix(path);
  emitAdminToast({ kind: "success" });
  return result;
}

export const adminApi = {
  freelancerOverview: () => request<{ data: FreelancerOverview }>("/api/freelancer/overview"),
  invalidateProject: (id: string) => {
    const prefix = `GET:/api/admin/client-projects/${id}`;
    for (const key of cache.keys()) if (key.startsWith(prefix)) cache.delete(key);
  },
  async login(email: string, password: string) {
    const data = await request<{ user: AdminUser; token: string }>("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    storeSession(data.token, data.user);
    return data.user;
  },

  async logout() {
    storeSession(null, null);
    await request("/api/auth/logout", { method: "POST" }).catch(() => {});
  },
  me: () => doFetch<{ data: AdminUser }>("/api/auth/me", {}),
  publicPreferences: () => request<{ data: { time_zone?: string; weekend_days?: string; date_format?: string } }>("/api/config"),

  dashboard: () => request<{ data: DashboardData }>("/api/admin/dashboard"),
  globalSearch: (query: string,offset=0) => request<{ data: AdminSearchResult[]; more:boolean }>(`/api/admin/search?q=${encodeURIComponent(query)}&offset=${offset}`),
  activityList: () => request<{ data: ActivityRecord[] }>("/api/admin/activity"),

  projectsList: () => request<{ data: ProjectRecord[] }>("/api/admin/projects"),
  projectGet: (id: string) => request<{ data: ProjectRecord }>(`/api/admin/projects/${id}`),
  projectImageUpload: async (input: { name: string; mimeType: string; file: File }) => {
    const fileBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(reader.error || new Error("Failed to read image"));
      reader.readAsDataURL(input.file);
    });
    return request<{ data: { url: string; name: string; size: number; media?: MediaRecord } }>("/api/admin/projects/images/upload", {
      method: "POST",
      body: { name: input.name, mimeType: input.mimeType, fileBase64 },
    });
  },
  projectCreate: (body: unknown) => request<{ data: ProjectRecord }>("/api/admin/projects", { method: "POST", body }),
  projectUpdate: (id: string, body: unknown) => request<{ message: string }>(`/api/admin/projects/${id}`, { method: "PUT", body }),
  projectDelete: (id: string) => request<{ message: string }>(`/api/admin/projects/${id}`, { method: "DELETE" }),
  projectSetFeatured: (id: string, featured: boolean) =>
    request<{ message: string }>(`/api/admin/projects/${id}/featured`, { method: "PATCH", body: { featured } }),

  articlesList: () => request<{ data: ArticleRecord[] }>("/api/admin/articles"),
  articleGet: (id: string) => request<{ data: ArticleRecord }>(`/api/admin/articles/${id}`),
  articleCreate: (body: unknown) => request<{ data: ArticleRecord }>("/api/admin/articles", { method: "POST", body }),
  articleUpdate: (id: string, body: unknown) => request<{ message: string }>(`/api/admin/articles/${id}`, { method: "PUT", body }),
  articleDelete: (id: string) => request<{ message: string }>(`/api/admin/articles/${id}`, { method: "DELETE" }),

  contactsList: () => request<{ data: ContactRecord[] }>("/api/admin/contacts"),
  contactGet: (id: string) => request<{ data: ContactRecord }>(`/api/admin/contacts/${id}`),
  contactDelete: (id: string) => request<{ message: string }>(`/api/admin/contacts/${id}`, { method: "DELETE" }),
  contactSetStatus: (id: string, status: ContactRecord["status"]) =>
    request<{ message: string }>(`/api/admin/contacts/${id}/status`, { method: "PATCH", body: { status } }),
  contactSetNotes: (id: string, notes: string) =>
    request<{ message: string }>(`/api/admin/contacts/${id}/notes`, { method: "PATCH", body: { notes } }),
  contactMessages: (id: string) => request<{ data: ContactMessageRecord[] }>(`/api/admin/contacts/${id}/messages`),
  contactSendMessage: (id: string, body: { body: string; channel: ContactMessageRecord["channel"] }) =>
    request<{ data: ContactMessageRecord }>(`/api/admin/contacts/${id}/messages`, { method: "POST", body }),
  contactUpdateNote: (id: string, messageId: string, body: string) =>
    request<{ data: ContactMessageRecord }>(`/api/admin/contacts/${id}/messages/${messageId}`, { method: "PATCH", body: { body } }),
  contactDeleteNote: (id: string, messageId: string) =>
    request<{ message: string }>(`/api/admin/contacts/${id}/messages/${messageId}`, { method: "DELETE" }),

  packsList: () => request<{ data: PackRecord[] }>("/api/admin/packs"),
  packGet: (id: string) => request<{ data: PackRecord }>(`/api/admin/packs/${id}`),
  packCreate: (body: unknown) => request<{ data: PackRecord }>("/api/admin/packs", { method: "POST", body }),
  packUpdate: (id: string, body: unknown) => request<{ message: string }>(`/api/admin/packs/${id}`, { method: "PUT", body }),
  packDelete: (id: string) => request<{ message: string }>(`/api/admin/packs/${id}`, { method: "DELETE" }),

  mediaList: () => request<{ data: MediaRecord[] }>("/api/admin/media"),
  mediaGet: (id: string) => request<{ data: MediaRecord }>(`/api/admin/media/${id}`),
  mediaCreate: (body: unknown) => request<{ data: MediaRecord }>("/api/admin/media", { method: "POST", body }),
  mediaUpdate: (id: string, body: unknown) => request<{ data: MediaRecord }>(`/api/admin/media/${id}`, { method: "PUT", body }),
  mediaDelete: (id: string) => request<{ message: string }>(`/api/admin/media/${id}`, { method: "DELETE" }),

  configGet: () => request<{ data: Record<string, unknown> }>("/api/admin/config"),
  configUpdate: (body: unknown) => request<{ message: string }>("/api/admin/config", { method: "PUT", body }),

  navigationList: () => request<{ data: NavItemRecord[] }>("/api/admin/navigation"),
  navigationGet: (id: string) => request<{ data: NavItemRecord }>(`/api/admin/navigation/${id}`),
  navigationCreate: (body: unknown) => request<{ data: NavItemRecord }>("/api/admin/navigation", { method: "POST", body }),
  navigationUpdate: (id: string, body: unknown) =>
    request<{ message: string }>(`/api/admin/navigation/${id}`, { method: "PUT", body }),
  navigationDelete: (id: string) => request<{ message: string }>(`/api/admin/navigation/${id}`, { method: "DELETE" }),

  seoList: () => request<{ data: Record<string, unknown>[] }>("/api/admin/seo"),
  seoUpdate: (settings: unknown) => request<{ message: string }>("/api/admin/seo", { method: "PUT", body: { settings } }),

  servicesGet: () => request<{ data: Record<string, unknown>[] }>("/api/admin/services"),
  serviceGet: (id: string) => request<{ data: Record<string, unknown> }>(`/api/admin/services/${id}`),
  serviceCreate: (body: unknown) => request<{ data: Record<string, unknown> }>("/api/admin/services", { method: "POST", body }),
  serviceUpdate: (id: string, body: unknown) => request<{ message: string }>(`/api/admin/services/${id}`, { method: "PUT", body }),
  serviceDelete: (id: string) => request<{ message: string }>(`/api/admin/services/${id}`, { method: "DELETE" }),
  pillarCreate: (body: unknown) => request<{ data: Record<string, unknown> }>("/api/admin/pillars", { method: "POST", body }),
  pillarUpdate: (id: string, body: unknown) => request<{ message: string }>(`/api/admin/pillars/${id}`, { method: "PUT", body }),
  pillarDelete: (id: string) => request<{ message: string }>(`/api/admin/pillars/${id}`, { method: "DELETE" }),

  usersList: () => request<{ data: AdminUserRecord[] }>("/api/admin/users"),
  userCreate: (body: unknown) => request<{ data: AdminUserRecord }>("/api/admin/users", { method: "POST", body }),
  userUpdate: (id: string, body: unknown) => request<{ message: string }>(`/api/admin/users/${id}`, { method: "PUT", body }),
  userDelete: (id: string) => request<{ message: string }>(`/api/admin/users/${id}`, { method: "DELETE" }),

  leadsList: (query = "") => request<{ data: LeadRecord[] }>(`/api/admin/leads${query}`),
  leadCreate: (body: unknown) => request<{ data: LeadRecord }>("/api/admin/leads", { method: "POST", body }),
  leadUpdate: (id: string, body: unknown) => request<{ data: LeadRecord }>(`/api/admin/leads/${id}`, { method: "PATCH", body }),
  leadDelete: (id: string) => request<{ message: string }>(`/api/admin/leads/${id}`, { method: "DELETE" }),
  leadConvert: (id: string, body: unknown) => request<{ data: { client: Record<string, unknown>; lead: LeadRecord } }>(`/api/admin/leads/${id}/convert`, { method: "POST", body }),
  leadArchive: (id: string) => request<{ message: string }>(`/api/admin/leads/${id}/archive`, { method: "POST" }),

  campaignsList: () => request<{ data: CampaignRecord[] }>("/api/admin/campaigns"),
  campaignCreate: (body: unknown) => request<{ data: CampaignRecord }>("/api/admin/campaigns", { method: "POST", body }),
  campaignUpdate: (id: string, body: unknown) => request<{ data: CampaignRecord }>(`/api/admin/campaigns/${id}`, { method: "PATCH", body }),
  campaignContentAll: () => request<{ data: CampaignContentRecord[] }>("/api/admin/campaign-content"),
  campaignContentList: (campaignId: string) => request<{ data: CampaignContentRecord[] }>(`/api/admin/campaigns/${campaignId}/content`),
  campaignContentCreate: (campaignId: string, body: unknown) => request<{ data: CampaignContentRecord }>(`/api/admin/campaigns/${campaignId}/content`, { method: "POST", body }),
  campaignContentUpdate: (id: string, body: unknown) => request<{ data: CampaignContentRecord }>(`/api/admin/campaign-content/${id}`, { method: "PATCH", body }),
  campaignContentDelete: (id: string) => request<{ message: string }>(`/api/admin/campaign-content/${id}`, { method: "DELETE" }),

  clientsList: () => request<{ data: ClientRecord[] }>("/api/admin/clients"),
  clientCreate: (body: unknown) => request<{ data: ClientRecord }>("/api/admin/clients", { method: "POST", body }),
  clientUpdate: (id: string, body: unknown) => request<{ data: ClientRecord }>(`/api/admin/clients/${id}`, { method: "PATCH", body }),
  clientDelete: (id: string) => request<{ message: string }>(`/api/admin/clients/${id}`, { method: "DELETE" }),
  clientProjectsList: () => request<{ data: ClientProjectRecord[] }>("/api/admin/client-projects"),
  clientProjectShell: (id: string) => request<{ data: ClientProjectRecord }>(`/api/admin/client-projects/${id}/shell`),
  projectDocumentUrl: (projectId: string, documentId: string) => request<{ data: { url: string } }>(`/api/admin/client-projects/${projectId}/documents/${documentId}/url`),
  clientProjectGet: (id: string) => request<{ data: ClientProjectRecord }>(`/api/admin/client-projects/${id}`),
  clientProjectCreate: (body: unknown) => request<{ data: ClientProjectRecord }>("/api/admin/client-projects", { method: "POST", body }),
  clientProjectUpdate: (id: string, body: unknown) => request<{ data: ClientProjectRecord }>(`/api/admin/client-projects/${id}`, { method: "PATCH", body }),
  clientProjectDelete: (id: string) => request<{ message: string }>(`/api/admin/client-projects/${id}`, { method: "DELETE" }),
  proposalsList: (status = "") => request<{ data: ProposalRecord[] }>(`/api/admin/proposals${status ? `?status=${encodeURIComponent(status)}` : ""}`),
  proposalGet: (id: string) => request<{ data: ProposalRecord }>(`/api/admin/proposals/${id}`),
  proposalCreate: (body: unknown) => request<{ data: ProposalRecord }>("/api/admin/proposals", { method: "POST", body }),
  proposalUpdate: (id: string, body: unknown) => request<{ data: ProposalRecord }>(`/api/admin/proposals/${id}`, { method: "PATCH", body }),
  proposalStatus: (id: string, body: unknown) => request<{ data: ProposalRecord }>(`/api/admin/proposals/${id}/status`, { method: "PATCH", body }),
  proposalRevisionCreate: (id: string, body: unknown) => request<{ data: ProposalRecord }>(`/api/admin/proposals/${id}/revisions`, { method: "POST", body }),
  proposalTranslationUpdate: (versionId: string, locale: "en" | "fr" | "ar", body: unknown) => request<{ data: ProposalTranslationRecord }>(`/api/admin/proposal-versions/${versionId}/translations/${locale}`, { method: "PATCH", body }),
  proposalConvertToProject: (id: string) => request<{ data: ClientProjectRecord }>(`/api/admin/proposals/${id}/convert-to-project`, { method: "POST" }),
  projectExecution: (id: string, view?: "summary", signal?: AbortSignal) => request<{ data: ProjectExecutionRecord }>(`/api/admin/client-projects/${id}/execution${view ? `?view=${view}` : ""}`, { signal }),
  projectExecutionPhase: (projectId: string, phaseId: string, signal?: AbortSignal) => request<{ data: ProjectPhaseRecord }>(`/api/admin/client-projects/${projectId}/execution/phases/${phaseId}`, { signal }),
  projectPhaseCreate: (id: string, body: unknown) => request<{ data: ProjectPhaseRecord }>(`/api/admin/client-projects/${id}/phases`, { method: "POST", body }),
  projectPhaseUpdate: (id: string, body: unknown) => request<{ data: ProjectPhaseRecord }>(`/api/admin/project-phases/${id}`, { method: "PATCH", body }),
  projectDeliverableCreate: (phaseId: string, body: unknown) => request<{ data: ProjectDeliverableRecord }>(`/api/admin/project-phases/${phaseId}/deliverables`, { method: "POST", body }),
  projectTaskCreate: (phaseId: string, body: unknown) => request<{ data: ProjectTaskRecord }>(`/api/admin/project-phases/${phaseId}/tasks`, { method: "POST", body }),
  projectTaskUpdate: (id: string, body: unknown) => request<{ data: ProjectTaskRecord }>(`/api/admin/project-tasks/${id}`, { method: "PATCH", body }),
  projectDepositUpdate: (id: string, body: unknown) => request<{ data: ClientProjectRecord }>(`/api/admin/client-projects/${id}/deposit`, { method: "PATCH", body }),
  projectWorkspace: (id: string, tab: string, signal?: AbortSignal) => request<{ data: ProjectWorkspaceRecord & { overview?: { phaseCount: number; changeCount: number; meetingCount: number; paymentCount: number } } }>(`/api/admin/client-projects/${id}/workspace?tab=${encodeURIComponent(tab)}`, { signal }),
  projectReport: (id: string) => request<{ data: Record<string, unknown> }>(`/api/admin/client-projects/${id}/report`),
  deliverableApproval: (id: string, body: unknown) => request<{ data: Record<string, unknown> }>(`/api/admin/project-deliverables/${id}/approvals`, { method: "POST", body }),
  changeRequestCreate: (projectId: string, body: unknown) => request<{ data: Record<string, unknown> }>(`/api/admin/client-projects/${projectId}/change-requests`, { method: "POST", body }),
  changeRequestUpdate: (id: string, body: unknown) => request<{ data: Record<string, unknown> }>(`/api/admin/project-change-requests/${id}`, { method: "PATCH", body }),
  meetingCreate: (projectId: string, body: unknown) => request<{ data: Record<string, unknown> }>(`/api/admin/client-projects/${projectId}/meetings`, { method: "POST", body }),
  communicationCreate: (projectId: string, body: unknown) => request<{ data: Record<string, unknown> }>(`/api/admin/client-projects/${projectId}/communications`, { method: "POST", body }),
  decisionCreate: (projectId: string, body: unknown) => request<{ data: Record<string, unknown> }>(`/api/admin/client-projects/${projectId}/decisions`, { method: "POST", body }),
  delayCreate: (projectId: string, body: unknown) => request<{ data: Record<string, unknown> }>(`/api/admin/client-projects/${projectId}/delays`, { method: "POST", body }),
  paymentMilestoneCreate: (projectId: string, body: unknown) => request<{ data: Record<string, unknown> }>(`/api/admin/client-projects/${projectId}/payment-milestones`, { method: "POST", body }),
  paymentMilestoneUpdate: (id: string, body: unknown) => request<{ data: Record<string, unknown> }>(`/api/admin/project-payment-milestones/${id}`, { method: "PATCH", body }),
  paymentTransactionCreate: (projectId: string, body: unknown) => request<{ data: Record<string, unknown> }>(`/api/admin/client-projects/${projectId}/payment-transactions`, { method: "POST", body }),
  paymentTransactionUpdate: (id: string, body: unknown) => request<{ data: Record<string, unknown> }>(`/api/admin/project-payment-transactions/${id}`, { method: "PATCH", body }),
  closeoutUpdate: (projectId: string, body: unknown) => request<{ data: Record<string, unknown> }>(`/api/admin/client-projects/${projectId}/closeout`, { method: "PUT", body }),
  supportRequestCreate: (projectId: string, body: unknown) => request<{ data: Record<string, unknown> }>(`/api/admin/client-projects/${projectId}/support-requests`, { method: "POST", body }),
  supportRequestUpdate: (id: string, body: unknown) => request<{ data: Record<string, unknown> }>(`/api/admin/project-support-requests/${id}`, { method: "PATCH", body }),
  projectDocumentCreate: (projectId: string, body: unknown) => request<{ data: ProjectDocumentRecord }>(`/api/admin/client-projects/${projectId}/documents`, { method: "POST", body }),
  projectDocumentUpload: async (projectId: string, input: { name: string; documentType: ProjectDocumentRecord["document_type"]; mimeType: string; notes?: string; file: File }) => {
    const fileBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(reader.error || new Error("Failed to read file"));
      reader.readAsDataURL(input.file);
    });
    return request<{ data: ProjectDocumentRecord }>(`/api/admin/client-projects/${projectId}/documents/upload`, {
      method: "POST",
      body: { name: input.name, documentType: input.documentType, mimeType: input.mimeType, notes: input.notes || "", fileBase64 },
    });
  },
  projectDocumentDelete: (projectId: string, documentId: string) => request<{ message: string }>(`/api/admin/client-projects/${projectId}/documents/${documentId}`, { method: "DELETE" }),
  projectFreelancerAssign: (id: string, body: unknown) => request<{ data: Record<string, unknown> }>(`/api/admin/client-projects/${id}/freelancers`, { method: "POST", body }),

  freelancersList: (compact = false) => request<{ data: FreelancerRecord[] }>(`/api/admin/freelancers${compact ? "?compact=1" : ""}`),
  freelancerCreate: (body: unknown) => request<{ data: FreelancerRecord }>("/api/admin/freelancers", { method: "POST", body }),
  freelancerUpdate: (id: string, body: unknown) => request<{ data: FreelancerRecord }>(`/api/admin/freelancers/${id}`, { method: "PATCH", body }),
  payoutsList: () => request<{ data: PayoutRecord[] }>("/api/admin/payouts"),
  payoutUpdate: (id: string, body: unknown) => request<{ data: PayoutRecord }>(`/api/admin/payouts/${id}`, { method: "PATCH", body }),

  inboxUpdates: () => doFetch<{data:{id:string;sender_id:string;sender:{name:string};body:string;created_at:string}[]}>("/api/admin/team/inbox-updates",{}),
  teamPeople: () => request<{data:{id:string;name:string;role:string}[]}>("/api/admin/team/people"),
  teamChanges: (id:string,after:string,signal:AbortSignal) => doFetch("/api/admin/team/"+encodeURIComponent(id)+"/changes?after="+encodeURIComponent(after),{signal}),
  teamThread: (id:string) => doFetch<{data:TeamMessage[]}>("/api/admin/team/"+encodeURIComponent(id),{}),
  teamSend: (id:string,body:string) => request<{data:TeamMessage}>("/api/admin/team/"+encodeURIComponent(id),{method:"POST",body:{body}}),
  teamAttachmentUpload: async (id:string,input:{name:string;mimeType:string;file:File}) => {
    const fileBase64 = await new Promise<string>((resolve,reject) => { const reader = new FileReader(); reader.onload=()=>resolve(String(reader.result||"")); reader.onerror=()=>reject(reader.error||new Error("Failed to read file")); reader.readAsDataURL(input.file); });
    return request<{data:TeamMessage}>("/api/admin/team/"+encodeURIComponent(id)+"/attachments",{method:"POST",body:{name:input.name,mimeType:input.mimeType,fileBase64}});
  },
  freelancerFiles:(id:string)=>doFetch<{data:{url:string;name:string}[]}>("/api/admin/freelancers/"+encodeURIComponent(id)+"/files",{}),
  freelancerUpload:(id:string,body:{name:string;content:string})=>request("/api/admin/freelancers/"+encodeURIComponent(id)+"/files",{method:"POST",body}),
  freelancerDelete: (id:string) => request("/api/admin/freelancers/"+encodeURIComponent(id),{method:"DELETE"}),
  payoutCreate: (body:unknown) => request("/api/admin/payouts",{method:"POST",body}),
  financeList: (query = "") => request<{ data: TransactionRecord[] }>(`/api/admin/finance${query}`),
  financeCreate: (body: unknown) => request<{ data: TransactionRecord }>("/api/admin/finance", { method: "POST", body }),
  financeUpdate: (id: string, body: unknown) => request<{ data: TransactionRecord }>(`/api/admin/finance/${id}`, { method: "PATCH", body }),
  financeVoid: (id: string) => request<{ data: TransactionRecord }>(`/api/admin/finance/${id}/void`, { method: "PATCH" }),
};
export type TeamMessage = {id:string;sender_id:string;body:string;created_at:string;attachments?:{id:string;name:string;mime_type:string;size_bytes:number;created_at:string;url:string|null}[]};


