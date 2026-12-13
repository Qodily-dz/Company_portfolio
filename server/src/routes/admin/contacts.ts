import { Router, Request, Response } from "express";
import { supabase } from "../../lib/supabase.js";
import { sendContactReplyEmail } from "../../lib/email.js";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  const { data, error } = await supabase
    .from("contact_requests")
    .select("*")
    .eq("from_contact_form",true)
    .order("created_at", { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json({ data });
});

router.param("id", async (_req,res,next,id)=>{
  const {data,error}=await supabase.from("contact_requests").select("id").eq("id",id).eq("from_contact_form",true).maybeSingle();
  if(error) return res.status(500).json({error:"Could not load request."});
  if(!data) return res.status(404).json({error:"Request not found"});
  next();
});

router.get("/:id", async (req: Request, res: Response) => {
  const { data, error } = await supabase
    .from("contact_requests")
    .select("*")
    .eq("id", req.params.id)
    .single();

  if (error || !data) return res.status(404).json({ error: "Request not found" });
  res.json({ data });
});

router.patch("/:id/status", async (req: Request, res: Response) => {
  const { status } = req.body;
  if (!["NEW", "CONTACTED", "IN_DISCUSSION", "CLOSED"].includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  const { error } = await supabase
    .from("contact_requests")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", req.params.id);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: "Status updated" });
});

router.patch("/:id/notes", async (req: Request, res: Response) => {
  const { notes } = req.body;
  const { error } = await supabase
    .from("contact_requests")
    .update({ notes, updated_at: new Date().toISOString() })
    .eq("id", req.params.id);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: "Notes updated" });
});

router.get("/:id/messages", async (req: Request, res: Response) => {
  const { data, error } = await supabase.from("contact_messages").select("*").eq("contact_request_id", req.params.id).order("created_at", { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data: data || [] });
});

router.post("/:id/messages", async (req: Request, res: Response) => {
  const body = typeof req.body?.body === "string" ? req.body.body.trim() : "";
  const channel = req.body?.channel === "EMAIL" ? "EMAIL" : "NOTE";
  if (!body) return res.status(400).json({ error: "Message body is required" });
  if (body.length > 10000) return res.status(400).json({ error: "Message is too long" });
  const { data: contact, error: contactError } = await supabase.from("contact_requests").select("id,name,email,status").eq("id", req.params.id).single();
  if (contactError || !contact) return res.status(404).json({ error: "Request not found" });
  if (channel === "EMAIL") {
    if (!contact.email) return res.status(400).json({ error: "This request has no email address" });
    try { await sendContactReplyEmail({ name: contact.name, email: contact.email, body }); }
    catch (error) { return res.status(502).json({ error: error instanceof Error ? error.message : "Failed to send email reply" }); }
  }
  const { data, error } = await supabase.from("contact_messages").insert({ contact_request_id: req.params.id, sender_type: "ADMIN", channel, body, status: "SENT", created_by: req.user?.userId || null }).select("*").single();
  if (error) return res.status(500).json({ error: error.message });
  await supabase.from("contact_requests").update(channel === "EMAIL" && contact.status==="NEW" ? { status: "CONTACTED", updated_at: new Date().toISOString() } : { updated_at: new Date().toISOString() }).eq("id", req.params.id);
  res.status(201).json({ data });
});

router.patch("/:id/messages/:messageId", async (req: Request, res: Response) => {
  const body = typeof req.body?.body === "string" ? req.body.body.trim() : "";
  if (!body || body.length > 10000) return res.status(400).json({ error: "Note must contain 1–10,000 characters" });
  const { data, error } = await supabase
    .from("contact_messages")
    .update({ body })
    .eq("id", req.params.messageId)
    .eq("contact_request_id", req.params.id)
    .eq("channel", "NOTE")
    .select("*")
    .maybeSingle();
  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: "Note not found" });
  res.json({ data });
});

router.delete("/:id/messages/:messageId", async (req: Request, res: Response) => {
  const { data, error } = await supabase
    .from("contact_messages")
    .delete()
    .eq("id", req.params.messageId)
    .eq("contact_request_id", req.params.id)
    .eq("channel", "NOTE")
    .select("id")
    .maybeSingle();
  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: "Note not found" });
  res.json({ message: "Note deleted" });
});

router.delete("/:id", async (req: Request, res: Response) => {
  const { error } = await supabase.from("contact_requests").update({from_contact_form:false}).eq("id", req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: "Request removed from inbox" });
});

export default router;
