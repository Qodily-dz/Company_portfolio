import { Request, Response, NextFunction } from "express";
import { verifyToken, type JwtPayload } from "../lib/jwt.js";
import { supabase } from "../lib/supabase.js";
import { canAccessAdminPath, normalizeWorkspaceRole } from "../lib/accessPolicy.js";

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.token || req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }

  // A role change must take effect before a seven-day JWT expires.
  let account: { id: string; email: string; role: string } | null = null;
  let error: unknown = null;
  try {
    const result = await supabase.from("admin_users")
      .select("id,email,role").eq("id", payload.userId).maybeSingle();
    account = result.data;
    error = result.error;
  } catch {
    return res.status(503).json({ error: "Account access could not be checked" });
  }
  if (error) return res.status(503).json({ error: "Account access could not be checked" });
  if (!account) return res.status(401).json({ error: "Account no longer exists" });
  const role = normalizeWorkspaceRole(account.role);
  if (!role) return res.status(403).json({ error: "Unknown account role" });
  req.user = {
    ...payload,
    email: account.email,
    role,
  };
  next();
}

export function adminOnly(req: Request, res: Response, next: NextFunction) {
  if (req.user?.role !== "ADMIN") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
}

export function campaignAccess(req: Request, res: Response, next: NextFunction) {
  if (req.user?.role && canAccessAdminPath(req.user.role as "ADMIN" | "EDITOR" | "FREELANCER", req.path)) return next();
  return res.status(403).json({ error: "This workspace is not available for your role" });
}

export function freelancerOnly(req: Request, res: Response, next: NextFunction) {
  if (req.user?.role !== "FREELANCER") return res.status(403).json({ error: "Freelancer access required" });
  next();
}
