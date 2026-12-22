import { Router, type Request, type Response } from "express";
import { supabase } from "../lib/supabase.js";

const router = Router();

router.get("/overview", async (req: Request, res: Response) => {
  const email = req.user?.email;
  if (!email) return res.status(401).json({ error: "Authentication required" });

  // The login email is the current link between an account and its freelancer
  // record. Never return another freelancer's assignments if the link is
  // missing or ambiguous.
  const personResult = await supabase.from("freelancers")
    .select("id,name,skills,status")
    .ilike("email", email.replace(/[\\%_]/g, "\\$&"))
    .limit(2);
  if (personResult.error) return res.status(503).json({ error: "Could not load your workspace" });
  const matches = personResult.data || [];
  if (matches.length > 1) return res.status(409).json({ error: "Multiple freelancer profiles match this account. Ask an admin to resolve them." });
  const person = matches[0];
  if (!person) return res.json({ data: { profile: null, projects: [], tasks: [] } });

  const [assignments, tasks] = await Promise.all([
    supabase.from("project_freelancers")
      .select("id,project:client_projects(id,name,status,progress_percent,due_at)")
      .eq("freelancer_id", person.id),
    supabase.from("project_tasks")
      .select("id,title,status,priority,target_at,project_id,phase:project_phases(name)")
      .eq("assignee_id", person.id)
      .order("target_at", { ascending: true, nullsFirst: false })
      .limit(100),
  ]);
  if (assignments.error || tasks.error) return res.status(503).json({ error: "Could not load your assigned work" });

  res.json({ data: { profile: person, projects: assignments.data || [], tasks: tasks.data || [] } });
});

export default router;
