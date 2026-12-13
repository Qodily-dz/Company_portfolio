CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  contact_request_id TEXT NOT NULL REFERENCES contact_requests(id) ON DELETE CASCADE,
  sender_type TEXT NOT NULL DEFAULT 'ADMIN' CHECK (sender_type IN ('CONTACT', 'ADMIN')),
  channel TEXT NOT NULL DEFAULT 'NOTE' CHECK (channel IN ('EMAIL', 'NOTE')),
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'SENT' CHECK (status IN ('SENT', 'FAILED')),
  created_by TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from public, anon, authenticated;
grant select,insert,update,delete on public.contact_messages to service_role;
create index if not exists contact_messages_thread_idx on public.contact_messages(contact_request_id,created_at);
notify pgrst,'reload schema';
