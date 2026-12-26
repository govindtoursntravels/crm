-- Govind Tours CRM — Non-Destructive Schema Update Script
-- Run this in Supabase Dashboard -> SQL Editor.
-- Safe to run on an existing database: does NOT drop or delete any existing tables or data.

-- 1. Create Passport Service table if it does not exist yet
create table if not exists public.passport_services (
  id text primary key,
  name text not null,
  contact text default '',
  service text default '',
  passport_type text default '',
  application_date text default '',
  status text not null default 'Documents Pending',
  notes text default '',
  created_at timestamptz not null default now()
);

alter table public.passport_services enable row level security;
do $$
begin
  create policy "crm_full_access_passport_services"
    on public.passport_services
    for all to anon, authenticated
    using (true)
    with check (true);
exception
  when duplicate_object then null;
end $$;

-- 2. Add Remarks / Notes column to all CRM tables (non-destructive)
alter table if exists public.leads add column if not exists notes text default '';
alter table if exists public.customers add column if not exists notes text default '';
alter table if exists public.passport_services add column if not exists notes text default '';
alter table if exists public.visa_applications add column if not exists notes text default '';
alter table if exists public.air_tickets add column if not exists notes text default '';
alter table if exists public.holiday_packages add column if not exists notes text default '';
alter table if exists public.accounts_payments add column if not exists notes text default '';
alter table if exists public.vendors add column if not exists notes text default '';
alter table if exists public.staff_hr add column if not exists notes text default '';

-- 3. Seed sample Passport Service records if empty
insert into public.passport_services (id, name, contact, service, passport_type, application_date, status, notes) values
  ('PASS-301', 'Anaya Desai', '+91 98980 34567', 'New Passport', 'Fresh', '2026-12-10', 'Documents Pending', ''),
  ('PASS-302', 'Rohan Shah', '+91 98791 11122', 'Passport Renewal', 'Re-issue', '2026-12-09', 'Under Process', ''),
  ('PASS-303', 'Mira Patel', '+91 98250 45678', 'Tatkaal Passport', 'Tatkaal', '2026-12-08', 'Approved', '')
on conflict (id) do nothing;

-- 4. Ensure Admin and Desk 1–4 profiles exist (keeps any existing profiles intact)
insert into public.user_profiles (role_key, display_name, role, department, email, avatar_initials) values
  ('admin', 'Admin', 'Admin', 'Management', 'admin@govindtours.com', 'AD'),
  ('desk1', 'Desk 1', 'Desk 1', 'Operations', 'desk1@govindtours.com', 'D1'),
  ('desk2', 'Desk 2', 'Desk 2', 'Operations', 'desk2@govindtours.com', 'D2'),
  ('desk3', 'Desk 3', 'Desk 3', 'Operations', 'desk3@govindtours.com', 'D3'),
  ('desk4', 'Desk 4', 'Desk 4', 'Operations', 'desk4@govindtours.com', 'D4')
on conflict (role_key) do nothing;
