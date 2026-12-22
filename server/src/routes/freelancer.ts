import { Router, type Request, type Response } from "express";
import { supabase } from "../lib/supabase.js";

const router = Router();

router.get("/overview", async (req: Request, res: Response) => {
  const accountId = req.user?.userId;
  if (!accountId) return res.status(401).json({ error: "Authentication required" });

  // The database's unique foreign key is the only authority for this account's
  // delivery profile. Email and name changes cannot transfer assigned work.
  const personResult = await supabase.from("freelancers")
    .select("id,name,skills,status")
    .eq("account_user_id", accountId)
    .maybeSingle();
  if (personResult.error) return res.status(503).json({ error: "Could not load your workspace" });
  const person = personResult.data;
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
