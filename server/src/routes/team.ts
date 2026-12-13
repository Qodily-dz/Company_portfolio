import { Router } from "express";
import { supabase } from "../lib/supabase.js";
import crypto from "node:crypto";

type Listener = () => void;
const listeners = new Map<string, Set<Listener>>();
const threadKey = (a: string, b: string) => JSON.stringify([a, b].sort());
export const team = Router();
const ATTACHMENT_BUCKET = "team-attachments";
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["application/pdf", "image/png", "image/jpeg", "image/webp", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/zip", "application/x-zip-compressed"]);
const safeName = (name: string) => name.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 160) || "attachment";
async function withAttachments(messages: any[]) {
  if (!messages.length) return messages;
  const ids = messages.map((m) => m.id);
  const { data } = await supabase.from("team_message_attachments").select("id,message_id,name,mime_type,size_bytes,created_at,storage_path").in("message_id", ids);
  const grouped = new Map<string, any[]>();
  for (const attachment of data ?? []) {
    const signed = await supabase.storage.from(ATTACHMENT_BUCKET).createSignedUrl(attachment.storage_path, 600);
    const item = { id: attachment.id, name: attachment.name, mime_type: attachment.mime_type, size_bytes: attachment.size_bytes, created_at: attachment.created_at, url: signed.data?.signedUrl ?? null };
    const list = grouped.get(attachment.message_id) ?? []; list.push(item); grouped.set(attachment.message_id, list);
  }
  return messages.map((message) => ({ ...message, attachments: grouped.get(message.id) ?? [] }));
}
team.get("/inbox-updates",async(req,res)=>{
  const {data,error}=await supabase.from("team_messages")
    .select("id,sender_id,body,created_at,sender:admin_users!team_messages_sender_id_fkey(name)")
    .eq("recipient_id",req.user!.userId).order("created_at",{ascending:false}).limit(50);
  if(error) return res.status(500).json({error:"Could not load message notifications."});
  res.json({data});
});
team.get("/:peer/changes", async (req,res) => {
  const me = req.user!.userId;
  const peer = req.params.peer;
  const key = threadKey(me,peer);
  const waiting = listeners.get(key) ?? new Set<Listener>();
  listeners.set(key,waiting);
  let closed = false;
  function cleanup() {
    closed = true;
    clearTimeout(timer);
    waiting.delete(wake);
    if (!waiting.size && listeners.get(key) === waiting) listeners.delete(key);
  }
  function wake() {
    if (!closed) res.json({changed:true});
    cleanup();
  }
  const timer = setTimeout(wake,20000);
  waiting.add(wake);
  res.on("close",cleanup);
  // Compare after subscribing so a message arriving between reads is observed.
  const newest = await Promise.all([[me,peer],[peer,me]].map(([from,to]) =>
    supabase.from("team_messages").select("id,created_at").eq("sender_id",from)
      .eq("recipient_id",to).order("created_at",{ascending:false}).limit(1)));
  if (closed) return;
  if (newest.some(r=>r.error)) {
    cleanup();
    return res.status(503).json({error:"Could not watch conversation."});
  }
  const last = newest.flatMap(r=>r.data ?? []).sort((a,b)=>b.created_at.localeCompare(a.created_at))[0];
  if ((last?.id ?? "") !== req.query.after) wake();
});
team.get("/people", async (req,res) => {
  const {data,error} = await supabase.from("admin_users").select("id,name,role").neq("id",req.user!.userId).order("name");
  if(error) return res.status(500).json({error:"Could not load teammates."});
  res.json({data});
});
team.get("/:peer", async (req,res) => {
  const me=req.user!.userId, peer=req.params.peer;
  const [sent,received]=await Promise.all([[me,peer],[peer,me]].map(([from,to]) =>
    supabase.from("team_messages").select("id,sender_id,body,created_at").eq("sender_id",from).eq("recipient_id",to).order("created_at",{ascending:false}).limit(100)));
  if(sent.error || received.error) return res.status(500).json({error:"Could not load this conversation."});
  res.json({data:await withAttachments([...sent.data,...received.data].sort((a,b)=>a.created_at.localeCompare(b.created_at)).slice(-100))});
});
team.post("/:peer", async (req,res) => {
  const body=typeof req.body.body==="string" ? req.body.body.trim() : "";
  if(!body || body.length>4000 || req.params.peer===req.user!.userId) return res.status(400).json({error:"Choose a teammate and enter up to 4,000 characters."});
  const {data,error}=await supabase.from("team_messages").insert({sender_id:req.user!.userId,recipient_id:req.params.peer,body}).select("id,sender_id,body,created_at").single();
  if(error) return res.status(400).json({error:"Could not send to this teammate."});
  listeners.get(threadKey(req.user!.userId,String(req.params.peer)))?.forEach(wake=>wake());
  res.status(201).json({data});
});

team.post("/:peer/attachments", async (req,res) => {
  const peer = String(req.params.peer);
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const mimeType = typeof req.body.mimeType === "string" ? req.body.mimeType : "";
  const encoded = typeof req.body.fileBase64 === "string" ? req.body.fileBase64 : "";
  if (!name || !encoded || !ALLOWED_TYPES.has(mimeType) || peer === req.user!.userId) return res.status(400).json({error:"Choose a PDF, image, DOCX, or ZIP attachment."});
  const base64 = encoded.includes(",") ? encoded.split(",", 2)[1] : encoded;
  let buffer: Buffer;
  try { buffer = Buffer.from(base64, "base64"); } catch { return res.status(400).json({error:"Could not read this attachment."}); }
  if (!buffer.length || buffer.length > MAX_FILE_SIZE) return res.status(400).json({error:"Attachments must be smaller than 10 MB."});
  const id = crypto.randomUUID();
  const storagePath = `team/${req.user!.userId}/${peer}/${id}-${safeName(name)}`;
  const uploaded = await supabase.storage.from(ATTACHMENT_BUCKET).upload(storagePath, buffer, {contentType:mimeType, upsert:false});
  if (uploaded.error) return res.status(500).json({error:"Could not upload this attachment."});
  const message = await supabase.from("team_messages").insert({sender_id:req.user!.userId, recipient_id:peer, body:`Attached file: ${name}`}).select("id,sender_id,body,created_at").single();
  if (message.error) { await supabase.storage.from(ATTACHMENT_BUCKET).remove([storagePath]); return res.status(500).json({error:"Could not send this attachment."}); }
  const attachment = await supabase.from("team_message_attachments").insert({message_id:message.data.id,name:safeName(name),storage_path:storagePath,mime_type:mimeType,size_bytes:buffer.length}).select("id,name,mime_type,size_bytes,created_at,storage_path").single();
  if (attachment.error) return res.status(500).json({error:"Attachment metadata could not be saved."});
  const signed = await supabase.storage.from(ATTACHMENT_BUCKET).createSignedUrl(storagePath, 600);
  listeners.get(threadKey(req.user!.userId,peer))?.forEach(wake=>wake());
  res.status(201).json({data:{...message.data,attachments:[{id:attachment.data.id,name:attachment.data.name,mime_type:attachment.data.mime_type,size_bytes:attachment.data.size_bytes,created_at:attachment.data.created_at,url:signed.data?.signedUrl ?? null}]}});
});

