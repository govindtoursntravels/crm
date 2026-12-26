-- Govind Tours CRM — Supabase Schema & Seed Script
-- Run this script once in your Supabase Dashboard -> SQL Editor.

-- 1. Leads
create table if not exists public.leads (
  id text primary key,
  name text not null,
  contact text default '',
  service text default '',
  source text default '',
  owner text default '',
  status text not null default 'New',
  date text default '',
  notes text default '',
  created_at timestamptz not null default now()
);

-- 2. Passport Service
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

-- 3. Visa Management
create table if not exists public.visa_applications (
  id text primary key,
  name text not null,
  service text default '',
  country text default '',
  travel text default '',
  status text not null default 'Documents Pending',
  owner text default '',
  notes text default '',
  created_at timestamptz not null default now()
);

-- 4. Air Tickets
create table if not exists public.air_tickets (
  id text primary key,
  name text not null,
  route text default '',
  airline text default '',
  travel text default '',
  pnr text default '',
  amount text default '',
  status text not null default 'On Hold',
  notes text default '',
  created_at timestamptz not null default now()
);

-- 5. Holiday Packages
create table if not exists public.holiday_packages (
  id text primary key,
  name text not null,
  destination text default '',
  duration text default '',
  price text default '',
  bookings text default '0',
  status text not null default 'Active',
  notes text default '',
  created_at timestamptz not null default now()
);

-- 6. Accounts & Payments
create table if not exists public.accounts_payments (
  id text primary key,
  name text not null,
  type text default '',
  date text default '',
  amount text default '',
  method text default '',
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);

-- 7. Vendors
create table if not exists public.vendors (
  id text primary key,
  name text not null,
  category text default '',
  contact text default '',
  city text default '',
  status text not null default 'Active',
  created_at timestamptz not null default now()
);

-- 8. Staff & HR
create table if not exists public.staff_hr (
  id text primary key,
  name text not null,
  role text default '',
  department text default '',
  phone text default '',
  status text not null default 'Active',
  created_at timestamptz not null default now()
);

-- 9. Company Settings
create table if not exists public.company_settings (
  id text primary key default 'default',
  name text not null default 'Govind Tours',
  city text not null default 'Ahmedabad',
  phone text not null default '+91 79 4000 0000',
  email text not null default 'info@govindtours.com',
  updated_at timestamptz not null default now()
);

-- 10. User Profiles (5 Role-Based Accounts)
create table if not exists public.user_profiles (
  role_key text primary key,
  display_name text not null,
  role text not null,
  department text not null,
  email text default '',
  avatar_initials text not null default 'GT',
  updated_at timestamptz not null default now()
);

-- Enable Row-Level Security (RLS) on all tables.
-- Note: Policies currently allow anon + authenticated access because frontend
-- uses hardcoded role login in Phase 1. Tighten to auth.uid() / JWT role claims
-- when migrating to Supabase Auth.
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'leads', 'passport_services', 'visa_applications', 'air_tickets',
    'holiday_packages', 'accounts_payments', 'vendors', 'staff_hr',
    'company_settings', 'user_profiles'
  ]
  loop
    execute format('alter table public.%I enable row level security;', tbl);
    execute format('drop policy if exists "crm_full_access_%I" on public.%I;', tbl, tbl);
    execute format(
      'create policy "crm_full_access_%I" on public.%I for all to anon, authenticated using (true) with check (true);',
      tbl, tbl
    );
  end loop;
end $$;

-- Ensure notes column exists on existing tables
alter table if exists public.leads add column if not exists notes text default '';
alter table if exists public.passport_services add column if not exists notes text default '';
alter table if exists public.visa_applications add column if not exists notes text default '';
alter table if exists public.air_tickets add column if not exists notes text default '';
alter table if exists public.holiday_packages add column if not exists notes text default '';

-- Seed Initial CRM Data (Idempotent)
insert into public.leads (id, name, contact, service, source, owner, status, date) values
  ('LD-1024', 'Aarav Shah', '+91 98790 12345', 'Dubai Holiday', 'Website', 'Riya', 'New', '2026-12-10'),
  ('LD-1023', 'Mira Patel', '+91 98250 45678', 'Schengen Visa', 'WhatsApp', 'Karan', 'Follow-up', '2026-12-09'),
  ('LD-1022', 'Dev Mehta', '+91 99090 23456', 'Air Ticket', 'Referral', 'Riya', 'Qualified', '2026-12-08'),
  ('LD-1021', 'Anaya Desai', '+91 98980 34567', 'Bali Package', 'Walk-in', 'Neha', 'Converted', '2026-12-07')
on conflict (id) do nothing;

insert into public.passport_services (id, name, contact, service, passport_type, application_date, status, notes) values
  ('PASS-301', 'Anaya Desai', '+91 98980 34567', 'New Passport', 'Fresh', '2026-12-10', 'Documents Pending', ''),
  ('PASS-302', 'Rohan Shah', '+91 98791 11122', 'Passport Renewal', 'Re-issue', '2026-12-09', 'Under Process', ''),
  ('PASS-303', 'Mira Patel', '+91 98250 45678', 'Tatkaal Passport', 'Tatkaal', '2026-12-08', 'Approved', '')
on conflict (id) do nothing;

insert into public.visa_applications (id, name, service, country, travel, status, owner) values
  ('VISA-208', 'Mira Patel', 'Schengen Tourist', 'France', '22 Dec 2026', 'Documents Pending', 'Karan'),
  ('VISA-207', 'Rohan Shah', 'UAE Visit Visa', 'UAE', '18 Dec 2026', 'Under Process', 'Neha'),
  ('VISA-206', 'Ishita Rao', 'UK Visitor', 'United Kingdom', '05 Jan 2027', 'Approved', 'Karan')
on conflict (id) do nothing;

insert into public.air_tickets (id, name, route, airline, travel, pnr, amount, status) values
  ('TKT-340', 'Aarav Shah', 'AMD → DXB', 'IndiGo', '18 Dec 2026', 'K8P2QX', '₹24,500', 'Confirmed'),
  ('TKT-339', 'Mira Patel', 'AMD → CDG', 'Air India', '22 Dec 2026', 'P4LM2A', '₹48,200', 'On Hold'),
  ('TKT-338', 'Dev Mehta', 'AMD → DEL', 'Akasa Air', '15 Dec 2026', 'A7N5BD', '₹8,750', 'Confirmed')
on conflict (id) do nothing;

insert into public.holiday_packages (id, name, destination, duration, price, bookings, status) values
  ('PKG-091', 'Dubai City Escape', 'Dubai, UAE', '5 Nights / 6 Days', '₹68,000', '12', 'Active'),
  ('PKG-090', 'Bali Tropical Retreat', 'Bali, Indonesia', '6 Nights / 7 Days', '₹82,500', '8', 'Active'),
  ('PKG-089', 'European Highlights', 'France · Switzerland · Italy', '9 Nights / 10 Days', '₹1,85,000', '5', 'Draft')
on conflict (id) do nothing;

insert into public.accounts_payments (id, name, type, date, amount, method, status) values
  ('INV-720', 'Aarav Shah', 'Customer Receipt', '10 Dec 2026', '₹24,500', 'UPI', 'Received'),
  ('INV-719', 'Skyline Hotels', 'Vendor Payment', '09 Dec 2026', '₹38,000', 'Bank Transfer', 'Pending'),
  ('INV-718', 'Anaya Desai', 'Package Balance', '08 Dec 2026', '₹15,000', 'Cash', 'Overdue')
on conflict (id) do nothing;

insert into public.vendors (id, name, category, contact, city, status) values
  ('VEN-041', 'Skyline Hotels', 'Hotel Supplier', '+91 79 4000 2200', 'Ahmedabad', 'Active'),
  ('VEN-042', 'Global Visa Services', 'Visa Partner', '+91 22 4100 3300', 'Mumbai', 'Active'),
  ('VEN-043', 'AeroLink Consolidators', 'Airline Consolidator', '+91 11 4500 1100', 'Delhi', 'On Hold')
on conflict (id) do nothing;

insert into public.staff_hr (id, name, role, department, phone, status) values
  ('EMP-014', 'Riya Sharma', 'Sales Executive', 'Sales', '+91 98790 11111', 'Active'),
  ('EMP-015', 'Karan Mehta', 'Visa Executive', 'Visa', '+91 98250 22222', 'Active'),
  ('EMP-016', 'Neha Joshi', 'Ticketing Executive', 'Ticketing', '+91 99090 33333', 'On Leave')
on conflict (id) do nothing;

insert into public.company_settings (id, name, city, phone, email) values
  ('default', 'Govind Tours', 'Ahmedabad', '+91 79 4000 0000', 'info@govindtours.com')
on conflict (id) do nothing;

insert into public.user_profiles (role_key, display_name, role, department, email, avatar_initials) values
  ('admin', 'Admin', 'Admin', 'Management', 'admin@govindtours.com', 'AD'),
  ('desk1', 'Desk 1', 'Desk 1', 'Operations', 'desk1@govindtours.com', 'D1'),
  ('desk2', 'Desk 2', 'Desk 2', 'Operations', 'desk2@govindtours.com', 'D2'),
  ('desk3', 'Desk 3', 'Desk 3', 'Operations', 'desk3@govindtours.com', 'D3'),
  ('desk4', 'Desk 4', 'Desk 4', 'Operations', 'desk4@govindtours.com', 'D4')
on conflict (role_key) do nothing;
