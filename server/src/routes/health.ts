import { Router } from "express";
import { supabase } from "../lib/supabase.js";

const health = Router();

/**
 * A deliberately tiny database read used by the scheduled keepalive.
 * It returns no application data; its only purpose is to keep the connection
 * path exercised and make database failures observable without authenticating.
 */
export const pingDatabase = async (): Promise<boolean> => {
  const { error } = await supabase.from("client_projects").select("id").limit(1);
  return !error;
};

health.get("/db", async (_req, res) => {
  try {
    if (!(await pingDatabase())) {
      return res.status(503).json({ status: "error", database: "unavailable" });
    }

    return res.json({ status: "ok", database: "ok", timestamp: new Date().toISOString() });
  } catch {
    return res.status(503).json({ status: "error", database: "unavailable" });
  }
});

export default health;
