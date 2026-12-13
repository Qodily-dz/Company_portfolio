-- Private attachments for internal team messages.
create table if not exists public.team_message_attachments (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.team_messages(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 180),
  storage_path text not null unique,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 10485760),
  created_at timestamptz not null default now()
);

create index if not exists team_message_attachments_message_idx
  on public.team_message_attachments(message_id, created_at desc);

alter table public.team_message_attachments enable row level security;
revoke all on public.team_message_attachments from public, anon, authenticated;
grant select, insert, delete on public.team_message_attachments to service_role;

insert into storage.buckets (id, name, public)
values ('team-attachments', 'team-attachments', false)
on conflict (id) do nothing;
