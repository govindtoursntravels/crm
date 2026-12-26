# v2 UI Updates, Desk Roles, Remarks & Date Inputs

## Overview
This update ports the visual and functional UI improvements from `v2` into the primary Supabase-backed CRM application, streamlines user access into `Admin` and `Desk 1`–`Desk 4` roles, adds a `Remarks / Notes` textarea for additional requests, and upgrades all date fields to native `<input type="date">` pickers.

## Changes Implemented

### 1. Role-Based Access (`src/lib/auth.js`)
- Replaced the legacy roles (`Visa Executive`, `Air Executive`, `Packages Executive`, `General`) with:
  - `admin` (**Admin**): Full access to all 12 modules, company settings editing, and record deletion.
  - `desk1` – `desk4` (**Desk 1** – **Desk 4**): Operational access to `Dashboard`, `Leads`, `Passport Service`, `Visa Management`, `Air Tickets`, `Holiday Packages`, `Vendors`, `Integrations`, and `Settings`.
- `authenticateRole()` normalizes whitespace so users can sign in with either `desk1` or `Desk 1`.

### 2. Passport Service & Supabase Schema (`src/lib/crmService.js`, `supabase/update_schema.sql`, `supabase/schema.sql`)
- Replaced `Customers` with **Passport Service** (`public.passport_services`) in `TABLE_MAP`, `ID_PREFIX_MAP` (`PASS`), and `EMPTY_DATA`.
- Added `fromDbRow()` / `toDbPayload()` field mapping between camelCase UI keys (`passportType`, `applicationDate`) and PostgreSQL snake_case columns (`passport_type`, `application_date`).
- Added [supabase/update_schema.sql](file:///c:/Users/SIS/Documents/nxrth/govind_tours/crm/govind-tours-crm/supabase/update_schema.sql) as a non-destructive migration script that creates `passport_services` and adds `notes text default ''` to all CRM tables (`leads`, `customers`, `passport_services`, `visa_applications`, `air_tickets`, `holiday_packages`, `accounts_payments`, `vendors`, `staff_hr`) without dropping any existing tables or data.
- Updated `fetchWorkspaceData()` to gracefully skip an unmigrated single table (`PGRST205`) so existing tables continue loading.

### 3. UI, Remarks & Date Inputs (`src/main.jsx`, `src/styles.css`)
- **Lead Field Filter:** Added `leadFilterField` and `leadFilterValue` controls in `DataPage` for filtering Leads by any column.
- **Structured Modal Dropdowns:** `RecordModal` renders `<select>` dropdowns for `service`, `source`, and `owner` (`Admin`, `Desk 1`–`Desk 4`), while preserving any legacy values on existing records.
- **Remarks / Notes Box:** Added a full-width `Remarks / Notes` `<textarea>` in `RecordModal` across all CRM data forms (`Boolean(cfg)`).
- **Date Pickers:** Added `DATE_KEYS` (`date`, `travel`, `applicationDate`) and `toDateInputValue()` to render `<input type="date">` across all date fields while normalizing legacy text dates (e.g. `10 Dec 2026` → `2026-12-10`).
