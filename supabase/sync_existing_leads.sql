-- Govind Tours CRM — One-Time Backfill for Existing Leads
-- Run this in Supabase Dashboard -> SQL Editor.
-- Safely copies existing leads into their respective service tables without modifying or deleting any existing rows.

-- 1. Passport Service
insert into public.passport_services (id, name, contact, service, passport_type, application_date, status, notes)
select
  'PASS-' || l.id,
  l.name,
  coalesce(l.contact, ''),
  'Passport Service',
  'Fresh',
  coalesce(l.date, ''),
  'Documents Pending',
  coalesce(l.notes, '')
from public.leads l
where l.service ilike '%passport%'
on conflict (id) do nothing;

-- 2. Visa Management
insert into public.visa_applications (id, name, service, country, travel, owner, status, notes)
select
  'VISA-' || l.id,
  l.name,
  'Visa Service',
  '',
  coalesce(l.date, ''),
  coalesce(l.owner, ''),
  'Documents Pending',
  coalesce(l.notes, '')
from public.leads l
where l.service ilike '%visa%'
on conflict (id) do nothing;

-- 3. Air Tickets
insert into public.air_tickets (id, name, route, airline, travel, pnr, amount, status, notes)
select
  'TKT-' || l.id,
  l.name,
  '',
  '',
  coalesce(l.date, ''),
  '',
  '',
  'On Hold',
  coalesce(l.notes, '')
from public.leads l
where l.service ilike '%air%'
   or l.service ilike '%ticket%'
   or l.service ilike '%flight%'
on conflict (id) do nothing;

-- 4. Holiday Packages
insert into public.holiday_packages (id, name, destination, duration, price, bookings, status, notes)
select
  'PKG-' || l.id,
  l.name,
  '',
  '',
  '',
  '1',
  'Draft',
  coalesce(l.notes, '')
from public.leads l
where l.service ilike '%holiday%'
   or l.service ilike '%package%'
   or l.service ilike '%tour%'
on conflict (id) do nothing;
