alter table public.contact_requests add column if not exists from_contact_form boolean not null default false;
update public.contact_requests set from_contact_form=true where source='website' or build::text <> 'Other';
alter table public.payout_schedules
  alter column project_freelancer_id drop not null,
  alter column percent_of_payout drop not null,
  add column freelancer_id text references public.freelancers(id) on delete restrict,
  add column amount_dzd numeric(12,2),
  add constraint payout_recipient_amount check (
    (project_freelancer_id is not null and percent_of_payout is not null and freelancer_id is null and amount_dzd is null)
    or (project_freelancer_id is null and percent_of_payout is null and freelancer_id is not null and amount_dzd is not null and amount_dzd>0)
  );
create index payout_freelancer_idx on public.payout_schedules(freelancer_id);
notify pgrst,'reload schema';
