import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { JSON_BODY_LIMIT } from "./lib/attachmentLimits.js";

import { team } from "./routes/team.js";
import { authMiddleware, adminOnly, campaignAccess, freelancerOnly } from "./middleware/auth.js";

import publicProjects from "./routes/public/projects.js";
import publicArticles from "./routes/public/articles.js";
import publicServices from "./routes/public/services.js";
import publicPacks from "./routes/public/packs.js";
import publicProcess from "./routes/public/process.js";
import publicEngineering from "./routes/public/engineering.js";
import publicGrowth from "./routes/public/growth.js";
import publicLab from "./routes/public/lab.js";
import publicContact from "./routes/public/contact.js";
import publicSite from "./routes/public/site.js";
import health from "./routes/health.js";
import { pingDatabase } from "./routes/health.js";

import adminAuth from "./routes/admin/auth.js";
import adminDashboard from "./routes/admin/dashboard.js";
import adminProjects from "./routes/admin/projects.js";
import adminArticles from "./routes/admin/articles.js";
import adminContacts from "./routes/admin/contacts.js";
import adminWebsite from "./routes/admin/website.js";
import adminPacks from "./routes/admin/packs.js";
import adminMedia from "./routes/admin/media.js";
import adminUsers from "./routes/admin/users.js";
import freelancerDashboard from "./routes/freelancer.js";
import { operationsAdminRouter, leadIngestRouter } from "./routes/operations.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

/**
 * Origins are resolved dynamically instead of from a fixed list so local
 * development (any localhost port) and the Railway frontend keep working even
 * when Railway renames the subdomain. `CORS_ALLOW_RAILWAY` stays a hard
 * kill-switch (set it to "0"/"false") if you ever want a strict allowlist
 * again — otherwise the explicit `CORS_ORIGIN` values still document the
 * intended production frontends.
 */
const originHostname = (origin: string): string | null => {
  try {
    return new URL(origin).hostname.toLowerCase();
  } catch {
    return null;
  }
};

const allowRailway =
  !["0", "false", "no"].includes((process.env.CORS_ALLOW_RAILWAY || "").toLowerCase());

const isAllowedOrigin = (origin: string): boolean => {
  if (allowedOrigins.includes(origin)) return true;
  const host = originHostname(origin);
  if (!host) return false;
  // Local dev: the frontend runs on whichever localhost port, so match any.
  if (host === "localhost" || host === "127.0.0.1") return true;
  // Production: Railway assigns *.up.railway.app subdomains that can change
  // between deploys, so trust the whole Railway wildcard.
  return allowRailway && host.endsWith(".up.railway.app");
};

app.use(cors({
  origin: (origin, callback) => {
    // Requests without an Origin (curl, crawlers, health checks) always pass.
    if (!origin || isAllowedOrigin(origin)) {
      callback(null, true);
    } else {
      // Reject by withholding the CORS headers rather than throwing: throwing
      // surfaced as a 500 from the error handler, which reads like a server
      // fault and leaks noise into logs for what is a routine denial.
      callback(null, false);
    }
  },
  credentials: true,
}));
// Team attachments are sent as base64 JSON, which adds roughly 33% overhead
// to the binary size. Keep the documented 10 MB file limit usable on the wire.
app.use(express.json({ limit: JSON_BODY_LIMIT }));
app.use(cookieParser());

// ── Root & Health ───────────────────────────────────
app.get("/", (_req, res) => {
  res.json({
    name: "Qodily API",
    status: "online",
    health: "/api/health",
    frontend: process.env.CORS_ORIGIN || "http://localhost:3000",
  });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});
app.use("/api/health", health);

// Keep the database connection path exercised while Railway keeps the API
// process alive. The scheduled workflow is the wake-up mechanism; this timer
// is a second line of defense when the service remains running.
const DB_KEEPALIVE_INTERVAL_MS = 12 * 60 * 60 * 1000;
const keepaliveTimer = setInterval(() => {
  void pingDatabase();
}, DB_KEEPALIVE_INTERVAL_MS);
keepaliveTimer.unref();

// ── Public API ──────────────────────────────────────
app.use("/api/projects", publicProjects);
app.use("/api/articles", publicArticles);
app.use("/api/services", publicServices);
app.use("/api/packs", publicPacks);
app.use("/api/process", publicProcess);
app.use("/api/engineering", publicEngineering);
app.use("/api/growth", publicGrowth);
app.use("/api/lab", publicLab);
app.use("/api/contact", publicContact);
app.use("/api/leads/ingest", leadIngestRouter);
app.use("/api", publicSite);

// ── Auth (no middleware) ────────────────────────────
app.use("/api/auth", adminAuth);

// ── Admin API (auth required) ───────────────────────
app.use("/api/freelancer", authMiddleware, freelancerOnly, freelancerDashboard);
app.use("/api/admin/team", authMiddleware, adminOnly, team);
app.use("/api/admin/dashboard", authMiddleware, adminOnly, adminDashboard);
app.use("/api/admin/projects", authMiddleware, adminOnly, adminProjects);
app.use("/api/admin/articles", authMiddleware, adminOnly, adminArticles);
app.use("/api/admin/contacts", authMiddleware, adminOnly, adminContacts);
app.use("/api/admin/packs", authMiddleware, adminOnly, adminPacks);
app.use("/api/admin/media", authMiddleware, adminOnly, adminMedia);
app.use("/api/admin/users", authMiddleware, adminOnly, adminUsers);
app.use("/api/admin", authMiddleware, campaignAccess, operationsAdminRouter);
app.use("/api/admin", authMiddleware, adminOnly, adminWebsite);

app.listen(PORT, () => {
  console.log(`[qodily-api] Running on http://localhost:${PORT}`);
});

export default app;
