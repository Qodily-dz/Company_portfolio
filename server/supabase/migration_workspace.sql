create table if not exists public.team_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id text not null references public.admin_users(id),
  recipient_id text not null references public.admin_users(id),
  body text not null check(length(trim(body)) between 1 and 4000),
  created_at timestamptz not null default now(),
  check(sender_id <> recipient_id)
);
alter table public.team_messages enable row level security;
revoke all on public.team_messages from public, anon, authenticated;
grant select, insert on public.team_messages to service_role;
create index if not exists team_messages_thread on public.team_messages(sender_id,recipient_id,created_at desc);
alter table public.freelancers add column if not exists documents jsonb not null default '[]';
alter table public.financial_transactions alter column currency set default 'DZD';
alter table public.campaigns alter column currency set default 'DZD';
alter table public.client_projects alter column currency set default 'DZD';
notify pgrst, 'reload schema';
